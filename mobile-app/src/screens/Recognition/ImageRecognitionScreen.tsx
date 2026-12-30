import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { api, RecognitionJob } from "../../services/api";

export const ImageRecognitionScreen = () => {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [job, setJob] = useState<RecognitionJob | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const recognize = async (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const fileName = asset.fileName || `movie-fi-image-${Date.now()}.jpg`;
    const fileType = asset.mimeType || "image/jpeg";
    setImageUri(asset.uri);
    setJob(null);
    setIsUploading(true);
    try {
      const nextJob = await api.recognizeImage({
        uri: asset.uri,
        name: fileName,
        type: fileType,
        size: asset.fileSize ?? undefined,
      });
      setJob(nextJob);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Image recognition failed.";
      Alert.alert("Could not recognize image", message);
    } finally {
      setIsUploading(false);
    }
  };

  const selectImage = async () => {
    try {
      await recognize(
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          quality: 0.9,
        }),
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not open the photo library.";
      Alert.alert("Photo library unavailable", message);
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Camera permission needed",
          "Allow camera access to take a movie image.",
        );
        return;
      }
      await recognize(
        await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          quality: 0.9,
        }),
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not open the camera.";
      Alert.alert("Camera unavailable", message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Image Recognition</Text>
      <Text style={styles.description}>
        Choose or take an image to start recognition.
      </Text>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.preview} />
      ) : null}
      <TouchableOpacity
        accessibilityRole="button"
        disabled={isUploading}
        onPress={selectImage}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryButtonText}>Choose an image</Text>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        disabled={isUploading}
        onPress={takePhoto}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>Take a photo</Text>
      </TouchableOpacity>
      {isUploading ? (
        <View style={styles.progress}>
          <ActivityIndicator color="#00ff00" />
          <Text style={styles.status}>
            Uploading and starting recognitionâ€¦
          </Text>
        </View>
      ) : null}
      {job ? (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>Recognition {job.status}</Text>
          {job.recognizedMovie ? (
            <Text style={styles.status}>
              Match: {job.recognizedMovie.title}
            </Text>
          ) : null}
          {job.errorMessage ? (
            <Text style={styles.error}>{job.errorMessage}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#00ff00",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
  },
  description: {
    color: "#999",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 24,
  },
  preview: {
    width: 220,
    height: 220,
    borderRadius: 14,
    marginBottom: 24,
    backgroundColor: "#1a1a1a",
  },
  primaryButton: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: "#00ff00",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: { color: "#000", fontWeight: "700", fontSize: 16 },
  secondaryButton: {
    width: "100%",
    maxWidth: 320,
    borderColor: "#00ff00",
    borderWidth: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryButtonText: { color: "#00ff00", fontWeight: "600", fontSize: 16 },
  progress: { alignItems: "center", gap: 10, marginTop: 20 },
  status: { color: "#aaa", fontSize: 13, marginTop: 16, textAlign: "center" },
  result: { alignItems: "center", marginTop: 4 },
  resultTitle: {
    color: "#00ff00",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 14,
  },
  error: { color: "#ff7777", fontSize: 14, textAlign: "center", marginTop: 10 },
});
