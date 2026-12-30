import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity } from 'react-native';
import { api } from '../../services/api';

export const KeywordSearchScreen = ({ navigation }: any) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      const movies = await api.searchMovies(query);
      setResults(movies);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000', padding: 16 }}>
      <TextInput
        placeholder="Search movies..."
        placeholderTextColor="#666"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSearch}
        style={{
          backgroundColor: '#1a1a1a',
          color: '#fff',
          padding: 12,
          borderRadius: 8,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: '#00ff00',
        }}
      />

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('MovieDetail', { movie: item })}
            style={{
              padding: 12,
              borderBottomColor: '#1a1a1a',
              borderBottomWidth: 1,
            }}
          >
            <Text style={{ color: '#00ff00', fontSize: 14, fontWeight: '600' }}>
              {item.title}
            </Text>
            {item.year && (
              <Text style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                {item.year}
              </Text>
            )}
          </TouchableOpacity>
        )}
        loading={loading}
      />
    </View>
  );
};
