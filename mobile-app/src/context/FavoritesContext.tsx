import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Movie } from '../services/api';

interface FavoritesContextType {
  favorites: Movie[];
  isFavorited: (movieId: string) => boolean;
  addFavorite: (movie: Movie) => Promise<void>;
  removeFavorite: (movieId: string) => Promise<void>;
  isLoading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load favorites from AsyncStorage on app launch
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const storedFavorites = await AsyncStorage.getItem('favorites');
        if (storedFavorites) {
          setFavorites(JSON.parse(storedFavorites));
        }
      } catch (error) {
        console.error('Failed to load favorites:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFavorites();
  }, []);

  // Save favorites to AsyncStorage whenever they change
  const saveFavorites = async (newFavorites: Movie[]) => {
    try {
      await AsyncStorage.setItem('favorites', JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Failed to save favorites:', error);
    }
  };

  const isFavorited = (movieId: string): boolean => {
    return favorites.some((movie) => movie.id === movieId);
  };

  const addFavorite = async (movie: Movie) => {
    if (!isFavorited(movie.id)) {
      const newFavorites = [movie, ...favorites];
      setFavorites(newFavorites);
      await saveFavorites(newFavorites);
    }
  };

  const removeFavorite = async (movieId: string) => {
    const newFavorites = favorites.filter((movie) => movie.id !== movieId);
    setFavorites(newFavorites);
    await saveFavorites(newFavorites);
  };

  const value = {
    favorites,
    isFavorited,
    addFavorite,
    removeFavorite,
    isLoading,
  };

  return (
    <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
