import axios, { AxiosInstance, AxiosError } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:3000/api";

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  email: string;
  userId: string;
}

export interface Movie {
  id: string;
  title: string;
  posterUrl?: string;
  synopsis?: string;
  cast?: string;
  year?: number;
  releaseDate?: string;
}

export interface RecognitionJob {
  id: string;
  status: "pending" | "processing" | "completed" | "failed";
  mediaType: "audio" | "image";
  recognizedMovieId?: string | null;
  confidence?: number | null;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
}

class MovieFiAPI {
  private api: AxiosInstance;
  private accessToken: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      timeout: 30000,
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response interceptor for token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest: any = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = await AsyncStorage.getItem("refreshToken");
            if (refreshToken) {
              const response = await axios.post(`${API_URL}/auth/refresh`, {
                refreshToken,
              });

              this.accessToken = response.data.accessToken;
              await AsyncStorage.setItem("accessToken", this.accessToken);

              originalRequest.headers.Authorization = `Bearer ${this.accessToken}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            await this.logout();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );
  }

  async setAccessToken(token: string) {
    this.accessToken = token;
  }

  // Auth endpoints
  async register(credentials: AuthCredentials): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>(
      "/auth/register",
      credentials,
    );
    this.accessToken = response.data.accessToken;
    return response.data;
  }

  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>(
      "/auth/login",
      credentials,
    );
    this.accessToken = response.data.accessToken;
    return response.data;
  }

  async logout() {
    try {
      await this.api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      this.accessToken = null;
      await AsyncStorage.removeItem("accessToken");
      await AsyncStorage.removeItem("refreshToken");
    }
  }

  // Recognition endpoints
  async recognizeAudio(audioFile: {
    uri: string;
    name: string;
    type: string;
    size?: number;
  }) {
    return this.uploadAndRecognize(audioFile, "audio");
  }

  async recognizeImage(imageFile: {
    uri: string;
    name: string;
    type: string;
    size?: number;
  }) {
    return this.uploadAndRecognize(imageFile, "image");
  }

  private async uploadAndRecognize(
    file: { uri: string; name: string; type: string; size?: number },
    mediaType: "audio" | "image",
  ): Promise<RecognitionJob> {
    if (!file.type.toLowerCase().startsWith(`${mediaType}/`)) {
      throw new Error(`The selected file is not ${mediaType} media.`);
    }

    const localFileResponse = await fetch(file.uri);
    if (!localFileResponse.ok) {
      throw new Error("The selected file could not be read from this device.");
    }
    const blob = await localFileResponse.blob();
    const fileSize = blob.size > 0 ? blob.size : file.size || 0;
    if (!fileSize || fileSize > 100 * 1024 * 1024) {
      throw new Error("Choose a file smaller than 100 MB.");
    }

    const signedUpload = await this.api.post<{
      uploadUrl: string;
      fileKey: string;
    }>("/upload/sign", { fileName: file.name, fileType: file.type, fileSize });
    const putResponse = await fetch(signedUpload.data.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: blob,
    });
    if (!putResponse.ok) {
      throw new Error(`File upload failed (${putResponse.status}).`);
    }

    const verification = await this.api.post<{ valid: boolean }>(
      "/upload/verify",
      {
        fileKey: signedUpload.data.fileKey,
        fileSize,
      },
    );
    if (!verification.data.valid) {
      throw new Error("The uploaded file could not be verified. Try again.");
    }

    const recognition = await this.api.post<RecognitionJob>(
      `/recognize/${mediaType}`,
      {
        fileKey: signedUpload.data.fileKey,
        fileType: file.type,
        fileSize,
      },
    );
    return this.waitForRecognitionJob(recognition.data.id);
  }

  async waitForRecognitionJob(jobId: string): Promise<RecognitionJob> {
    let latest = await this.getRecognitionJob(jobId);
    for (let attempt = 0; attempt < 15; attempt += 1) {
      if (latest.status === "completed" || latest.status === "failed")
        return latest;
      await new Promise((resolve) => setTimeout(resolve, 1000));
      latest = await this.getRecognitionJob(jobId);
    }
    return latest;
  }

  async getRecognitionJob(jobId: string): Promise<RecognitionJob> {
    const response = await this.api.get<RecognitionJob>(
      `/recognize/jobs/${jobId}`,
    );
    return response.data;
  }

  // Search endpoints
  async searchMovies(query: string, limit = 20): Promise<Movie[]> {
    const response = await this.api.get<Movie[]>("/search", {
      params: { q: query, limit },
    });
    return response.data;
  }

  async getSuggestions(query: string, limit = 10): Promise<string[]> {
    const response = await this.api.get<string[]>("/search/suggestions", {
      params: { q: query, limit },
    });
    return response.data;
  }

  // Movie endpoints
  async getMovie(id: string): Promise<Movie> {
    const response = await this.api.get<Movie>(`/movies/${id}`);
    return response.data;
  }

  async getMovies(skip = 0, take = 20): Promise<Movie[]> {
    const response = await this.api.get<Movie[]>("/movies", {
      params: { skip, take },
    });
    return response.data;
  }

  // Favorites endpoints
  async getFavorites(skip = 0, take = 20): Promise<Movie[]> {
    const response = await this.api.get<Movie[]>("/users/favorites", {
      params: { skip, take },
    });
    return response.data;
  }

  async addFavorite(movieId: string): Promise<Movie> {
    const response = await this.api.post<Movie>("/users/favorites", {
      movieId,
    });
    return response.data;
  }

  async removeFavorite(movieId: string): Promise<{ message: string }> {
    const response = await this.api.delete<{ message: string }>(
      `/users/favorites/${movieId}`,
    );
    return response.data;
  }

  async isFavorited(movieId: string): Promise<boolean> {
    const response = await this.api.get<{ isFavorited: boolean }>(
      `/users/favorites/${movieId}`,
    );
    return response.data.isFavorited;
  }

  // Health check
  async healthCheck() {
    const response = await this.api.get("/health");
    return response.data;
  }
}

export const api = new MovieFiAPI();
