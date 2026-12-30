import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MovieDetailScreen } from '../screens/MovieDetailScreen';
import { MicrophoneRecognitionScreen } from '../screens/Recognition/MicrophoneRecognitionScreen';
import { ImageRecognitionScreen } from '../screens/Recognition/ImageRecognitionScreen';
import { KeywordSearchScreen } from '../screens/Recognition/KeywordSearchScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const HomeStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#1a1a1a' },
      headerTintColor: '#00ff00',
      headerTitleStyle: { color: '#fff' },
      cardStyle: { backgroundColor: '#000' },
    }}
  >
    <Stack.Screen name="HomeMain" component={HomeScreen} options={{ title: 'Movie-Fi' }} />
    <Stack.Screen name="MicrophoneRecognition" component={MicrophoneRecognitionScreen} />
    <Stack.Screen name="ImageRecognition" component={ImageRecognitionScreen} />
    <Stack.Screen name="KeywordSearch" component={KeywordSearchScreen} />
    <Stack.Screen name="MovieDetail" component={MovieDetailScreen} />
  </Stack.Navigator>
);

const FavoritesStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#1a1a1a' },
      headerTintColor: '#00ff00',
      headerTitleStyle: { color: '#fff' },
      cardStyle: { backgroundColor: '#000' },
    }}
  >
    <Stack.Screen name="FavoritesMain" component={FavoritesScreen} options={{ title: 'Favorites' }} />
    <Stack.Screen name="FavoriteMovieDetail" component={MovieDetailScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#1a1a1a' },
      headerTintColor: '#00ff00',
      headerTitleStyle: { color: '#fff' },
      cardStyle: { backgroundColor: '#000' },
    }}
  >
    <Stack.Screen name="ProfileMain" component={ProfileScreen} options={{ title: 'Profile' }} />
  </Stack.Navigator>
);

export const AppNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#1a1a1a',
          borderTopColor: '#00ff00',
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: '#00ff00',
        tabBarInactiveTintColor: '#666',
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          title: 'Search',
          tabBarLabel: 'Search',
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesStack}
        options={{
          title: 'Favorites',
          tabBarLabel: 'Favorites',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};
