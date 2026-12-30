import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';

export const HomeScreen = ({ navigation }: any) => {
  const searchModes = [
    {
      id: 'microphone',
      title: '🎤 Microphone',
      description: 'Record and recognize movies from audio',
      screen: 'MicrophoneRecognition',
    },
    {
      id: 'image',
      title: '📸 Image',
      description: 'Upload images to identify movies',
      screen: 'ImageRecognition',
    },
    {
      id: 'keyword',
      title: '🔍 Search',
      description: 'Search movies by title or cast',
      screen: 'KeywordSearch',
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#000', paddingTop: 20 }}>
      <Text style={{ color: '#fff', fontSize: 28, fontWeight: 'bold', paddingHorizontal: 20, marginBottom: 30 }}>
        Choose Recognition Method
      </Text>

      {searchModes.map((mode) => (
        <TouchableOpacity
          key={mode.id}
          onPress={() => navigation.navigate(mode.screen)}
          style={{
            marginHorizontal: 20,
            marginBottom: 16,
            padding: 20,
            backgroundColor: '#1a1a1a',
            borderRadius: 12,
            borderWidth: 2,
            borderColor: '#00ff00',
          }}
        >
          <Text style={{ color: '#00ff00', fontSize: 20, fontWeight: '600', marginBottom: 8 }}>
            {mode.title}
          </Text>
          <Text style={{ color: '#999', fontSize: 14 }}>{mode.description}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};
