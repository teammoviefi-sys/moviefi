# Movie-Fi Mobile App

A cross-platform Movie-Fi app for accounts, movie search, favorites, and audio/image capture. It uses React Native and Expo; recognition results still require a real backend provider.

## Quick Start

### Prerequisites
- Node.js 22.13+
- pnpm
- iOS: Mac with Xcode (for iOS development)
- Android: Android Studio with SDK (for Android development)
- Backend API running (see backend README)

### Installation

```bash
# Install dependencies
pnpm install

# Setup environment
cp .env.example .env

# Start development server
pnpm start

# For iOS (macOS only)
pnpm run ios

# For Android
pnpm run android

# For web (testing only)
pnpm run web
```

### Configuration

Copy `.env.example` to `.env` for local development:

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000/api
```
For local testing, use `http://10.0.2.2:3000/api` on the standard Android emulator. On an iOS simulator use `http://localhost:3000/api`. On a physical phone, use your computer's LAN IP and keep the phone and computer on the same network. The MinIO `MINIO_PUBLIC_ENDPOINT` in `backend/.env` must be reachable from that same device.

## Project Structure

```
mobile-app/
├── src/
│   ├── screens/
│   │   ├── Auth/               # Login/Register screens
│   │   ├── Recognition/        # Audio/Image recognition screens
│   │   ├── HomeScreen.tsx      # Main search mode selector
│   │   ├── FavoritesScreen.tsx # Saved favorites
│   │   ├── ProfileScreen.tsx   # User profile
│   │   └── MovieDetailScreen.tsx # Movie details
│   ├── components/             # Reusable UI components
│   ├── navigation/             # Navigation setup
│   ├── context/                # React Context (Auth, Favorites)
│   ├── services/               # API integration
│   └── App.tsx                 # Root component
├── app.json                    # Expo configuration
├── eas.json                    # EAS build configuration
├── tsconfig.json
├── package.json
└── babel.config.js
```

## Features

### Authentication
- User registration with email/password
- JWT-based login
- Automatic token refresh
- Persistent session with AsyncStorage

### Movie Recognition
1. **Microphone Mode** - Record audio snippets to recognize movies
2. **Image Mode** - Upload movie posters or stills
3. **Keyword Search** - Search by title or actor name

### Favorites Management
- Save/remove favorite movies
- Persistent local storage
- Quick access from dedicated screen

### User Profile
- View account email
- Logout functionality
- Settings placeholder for future features

## Navigation Flow

```
Auth Stack (if not logged in)
├── Login Screen
└── Register Screen

App Stack (after login)
├── Home Tab
│   ├── Search Mode Selector
│   ├── Microphone Recognition
│   ├── Image Recognition
│   ├── Keyword Search
│   └── Movie Detail
├── Favorites Tab
│   └── Favorites List
└── Profile Tab
    └── Profile Screen
```

## API Integration

All API calls go through the centralized `api.ts` service:

```typescript
import { api } from '../services/api';

// Authentication
await api.register({ email, password });
await api.login({ email, password });
await api.logout();

// Recognition
await api.recognizeAudio(audioFile);
await api.recognizeImage(imageFile);
await api.getRecognitionJob(jobId);

// Search
await api.searchMovies(query);
await api.getSuggestions(query);

// Favorites
await api.addFavorite(movieId);
await api.removeFavorite(movieId);
await api.isFavorited(movieId);
```

### Error Handling

The API client includes:
- Automatic token refresh on 401
- Request/response interceptors
- User-friendly error messages
- Token storage in AsyncStorage

## Testing

```bash
# Run unit tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage
pnpm test:cov
```

## Building for Production

### Prerequisites for Build
1. EAS Account: `npx eas-cli login`
2. Apple Developer Account (iOS)
3. Google Play Developer Account (Android)

### Build Commands

```bash
# Preview build (internal testing)
pnpm run build

# Submit to app stores
pnpm run submit
```

### Build Configuration

EAS submit settings are already in `eas.json`. Set the store app IDs and signing credentials in the owner accounts after EAS project initialization; keep service-account credentials out of the repository.

## Permissions

### iOS
- **Microphone** - Record audio for recognition
- **Camera** - Capture or select images
- **Photo Library** - Access device photos

### Android
- `RECORD_AUDIO` - Record audio
- `CAMERA` - Camera access
- `READ_EXTERNAL_STORAGE` - Access media
- `WRITE_EXTERNAL_STORAGE` - Save media

## Performance Tips

1. **Image Optimization** - Compress images before upload
2. **Audio Limits** - Max 30 seconds per recording
3. **Caching** - Use AsyncStorage for favorites
4. **Lazy Loading** - Load screens on-demand
5. **Memoization** - Use React.memo for components

## Common Issues

### Build Fails
```bash
# Clear cache and rebuild
expo prebuild --clean
pnpm run build
```

### Authentication Issues
- Check backend is running on correct port
- Verify `EXPO_PUBLIC_API_BASE_URL` is set
- Clear AsyncStorage: `AsyncStorage.clear()`

### Recording Not Working
- Check microphone permissions granted
- Test on physical device (emulator may have issues)
- Verify expo-audio is installed

### Image Upload Fails
- Ensure image size < 10MB
- Check camera permissions granted
- Verify backend S3/MinIO is accessible

## Development Workflow

1. Start backend: `cd backend && docker compose up`
2. Start Expo: `cd mobile-app && pnpm start`
3. Open in Expo Go app or emulator
4. Use hot reload for instant feedback

## Debugging

### Enable Debug Menu
Shake device or press `Cmd+D` (iOS), `Cmd+M` (Android simulator)

### View Logs
```bash
npx expo logs
```

### Console Output
Metro bundler shows all console.log from app

## Production Checklist

- [ ] Update app version in `app.json`
- [ ] Test on real device
- [ ] Update privacy policy
- [ ] Configure backend URLs
- [ ] Create app store screenshots
- [ ] Write app description
- [ ] Configure push notifications (if needed)
- [ ] Test offline functionality
- [ ] Verify error handling

## Support

- [React Native Docs](https://reactnative.dev)
- [Expo Docs](https://docs.expo.dev)
- [Navigation Guide](https://reactnavigation.org)

## License

MIT
