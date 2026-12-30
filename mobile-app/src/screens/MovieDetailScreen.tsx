import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useFavorites } from '../context/FavoritesContext';

export const MovieDetailScreen = ({ route }: any) => {
  const { movie } = route.params;
  const { isFavorited, addFavorite, removeFavorite } = useFavorites();
  const [favorited, setFavorited] = useState(isFavorited(movie.id));

  const handleToggleFavorite = async () => {
    try {
      if (favorited) {
        await removeFavorite(movie.id);
      } else {
        await addFavorite(movie);
      }
      setFavorited(!favorited);
    } catch (error) {
      console.error('Failed to update favorite:', error);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#000', padding: 16 }}>
      <Text style={{ color: '#00ff00', fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
        {movie.title}
      </Text>

      {movie.year && (
        <Text style={{ color: '#999', fontSize: 14, marginBottom: 8 }}>
          Year: {movie.year}
        </Text>
      )}

      {movie.synopsis && (
        <>
          <Text style={{ color: '#ccc', fontSize: 12, fontWeight: '600', marginTop: 16, marginBottom: 8 }}>
            Synopsis
          </Text>
          <Text style={{ color: '#999', fontSize: 13, lineHeight: 20, marginBottom: 16 }}>
            {movie.synopsis}
          </Text>
        </>
      )}

      {movie.cast && (
        <>
          <Text style={{ color: '#ccc', fontSize: 12, fontWeight: '600', marginTop: 16, marginBottom: 8 }}>
            Cast
          </Text>
          <Text style={{ color: '#999', fontSize: 13, lineHeight: 20, marginBottom: 16 }}>
            {movie.cast}
          </Text>
        </>
      )}

      <TouchableOpacity
        onPress={handleToggleFavorite}
        style={{
          padding: 16,
          backgroundColor: favorited ? '#ff6b6b' : '#00ff00',
          borderRadius: 8,
          alignItems: 'center',
          marginTop: 24,
          marginBottom: 40,
        }}
      >
        <Text style={{ color: favorited ? '#fff' : '#000', fontSize: 16, fontWeight: 'bold' }}>
          {favorited ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};
