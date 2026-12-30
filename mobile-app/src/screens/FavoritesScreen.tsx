import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useFavorites } from '../context/FavoritesContext';

export const FavoritesScreen = ({ navigation }: any) => {
  const { favorites } = useFavorites();

  if (favorites.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#999', fontSize: 16 }}>No favorite movies yet</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={favorites}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => navigation.navigate('FavoriteMovieDetail', { movie: item })}
          style={{ padding: 16, borderBottomColor: '#1a1a1a', borderBottomWidth: 1 }}
        >
          <Text style={{ color: '#00ff00', fontSize: 16, fontWeight: '600' }}>
            {item.title}
          </Text>
          <Text style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
            {item.year}
          </Text>
        </TouchableOpacity>
      )}
      style={{ flex: 1, backgroundColor: '#000' }}
    />
  );
};
