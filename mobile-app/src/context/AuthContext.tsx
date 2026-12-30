import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, AuthResponse } from '../services/api';

interface User {
  id: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  register: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore token on app launch
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = await AsyncStorage.getItem('accessToken');
        const userJson = await AsyncStorage.getItem('user');

        if (token && userJson) {
          await api.setAccessToken(token);
          setUser(JSON.parse(userJson));
        }
      } catch (e) {
        console.error('Failed to restore session:', e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const register = async (email: string, password: string) => {
    try {
      const response = await api.register({ email, password });
      await saveAuthResponse(response);
    } catch (error: any) {
      throw error.response?.data?.message || 'Registration failed';
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.login({ email, password });
      await saveAuthResponse(response);
    } catch (error: any) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      await AsyncStorage.removeItem('accessToken');
      await AsyncStorage.removeItem('refreshToken');
      await AsyncStorage.removeItem('user');
    }
  };

  const saveAuthResponse = async (response: AuthResponse) => {
    await AsyncStorage.setItem('accessToken', response.accessToken);
    await AsyncStorage.setItem('refreshToken', response.refreshToken);
    await api.setAccessToken(response.accessToken);

    const user: User = {
      id: response.userId,
      email: response.email,
    };
    setUser(user);
    await AsyncStorage.setItem('user', JSON.stringify(user));
  };

  const value = {
    user,
    isLoading,
    isSignedIn: !!user,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
