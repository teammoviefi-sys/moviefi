import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';

export const ProfileScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000', padding: 20, justifyContent: 'center' }}>
      <View style={{ marginBottom: 30 }}>
        <Text style={{ color: '#999', fontSize: 14, marginBottom: 8 }}>Email</Text>
        <Text style={{ color: '#fff', fontSize: 16 }}>{user?.email}</Text>
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        style={{
          padding: 16,
          backgroundColor: '#ff0000',
          borderRadius: 8,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};
