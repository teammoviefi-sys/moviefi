# Movie-Fi: Full-Stack Movie Recognition Platform

Movie-Fi is a cross-platform app for accounts, movie search, favorites, and audio/image capture. Recognition results use a mock provider until a real service is configured.

## 🚀 Quick Start

### Option 1: Using Docker (Recommended)

```bash
# Clone and setup
git clone <repo-url>
cd movie-fi

# Start backend
cd backend
docker compose up

# In another terminal, start mobile development
cd ../mobile-app
pnpm install
pnpm start
```

### Option 2: Local Development

```bash
# Backend
cd backend
pnpm install
pnpm run start:dev

# Mobile (in another terminal)
cd mobile-app
pnpm install
pnpm start
```

## 📁 Project Structure

```
movie-fi/
├── backend/              # NestJS API server
│   ├── src/             # Source code
│   ├── prisma/          # Database schema & migrations
│   ├── test/            # E2E tests
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── README.md
│
├── mobile-app/          # React Native/Expo application
│   ├── src/
│   │   ├── screens/     # UI screens
│   │   ├── components/  # Reusable components
│   │   ├── navigation/  # Navigation setup
│   │   ├── context/     # React Context
│   │   └── services/    # API integration
│   ├── app.json         # Expo config
│   ├── eas.json         # EAS build config
│   └── README.md
│
└── docs/                # Documentation
    ├── ARCHITECTURE.md
    ├── DEPLOYMENT.md
    └── API_REFERENCE.md
```

## 🛠 Tech Stack

### Backend
- **Framework:** NestJS 10
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** JWT
- **API Docs:** Swagger/OpenAPI
- **Storage:** AWS S3 / MinIO (local)
- **Containerization:** Docker & Docker Compose
- **Testing:** Jest with Supertest

### Mobile
- **Framework:** React Native with Expo
- **State Management:** React Context + AsyncStorage
- **Navigation:** React Navigation
- **Styling:** NativeWind (Tailwind for React Native)
- **HTTP:** Axios with interceptors
- **Permissions:** Expo permissions API

## 📱 Features

### Core Functionality
- **Audio Capture** - Record and upload audio clips
- **Image Capture** - Select, take, and upload an image
- **Keyword Search** - Search movies by title, actor, etc.
- **Favorites** - Save and manage favorite movies
- **User Authentication** - Secure JWT-based auth
- **Persistent Storage** - Favorites sync across sessions

### Security
- Bcrypt password hashing
- JWT token-based authentication
- CORS protection
- Input validation on all endpoints
- User-scoped database queries

## 🚀 Deployment

### Backend (Render)

```bash
# 1. Create Render account and connect GitHub repo
# 2. Create Web Service from Dockerfile
# 3. Add environment variables
# 4. Link PostgreSQL database
# 5. Deploy!

# Set these environment variables in Render:
DATABASE_URL=your_postgres_url
JWT_SECRET=your_secret_key
AWS_S3_BUCKET=your_bucket
# ... see backend/.env.example for full list
```

### Mobile (EAS/App Stores)

```bash
# Login to EAS
npx eas-cli login

# Build for stores
pnpm run build

# Submit to app stores
pnpm run submit

# Requires:
# - Apple Developer Account ($99/year)
# - Google Play Developer Account ($25 one-time)
```

See `DEPLOYMENT.md` for detailed steps.

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test              # Unit tests
pnpm run test:e2e      # E2E tests
pnpm run test:cov      # Coverage report

# Mobile tests
cd mobile-app
npm test
npm test:watch
```

## 📚 Documentation

- **[Backend README](./backend/README.md)** - API setup, endpoints, deployment
- **[Mobile README](./mobile-app/README.md)** - App development, build, deployment
- **[Architecture](./docs/ARCHITECTURE.md)** - System design overview
- **[API Reference](./docs/API_REFERENCE.md)** - Complete API endpoint documentation
- **[Deployment Guide](./docs/DEPLOYMENT.md)** - Production deployment steps

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout

### Recognition
- `POST /api/recognize/audio` - Recognize from audio
- `POST /api/recognize/image` - Recognize from image
- `GET /api/recognize/jobs/:id` - Check job status

### Search
- `GET /api/search?q=query` - Search movies
- `GET /api/search/suggestions?q=query` - Get suggestions

### Movies
- `GET /api/movies` - List movies
- `GET /api/movies/:id` - Get movie details

### Favorites
- `GET /api/users/favorites` - List favorites
- `POST /api/users/favorites` - Add favorite
- `DELETE /api/users/favorites/:movieId` - Remove favorite

See Swagger docs at `http://localhost:3000/api/docs` when running locally.

## 🔄 Recognition Service Integration

The recognition service is **mocked by default**. To integrate real providers:

### Audio Recognition
Replace mock in `backend/src/recognition/recognition.service.ts`:

```typescript
// Current: Returns random movie from database
// Real: Integrate with:
// - AssemblyAI (transcription + NLP)
// - ACRCloud (music/movie recognition)
// - Shazam API (music identification)
```

### Image Recognition
Replace mock in `backend/src/recognition/recognition.service.ts`:

```typescript
// Current: Returns random movie from database
// Real: Integrate with:
// - Google Vision API (label detection)
// - AWS Rekognition (object detection)
// - Cloudinary (AI-powered image analysis)
```

See `backend/README.md` for integration examples.

## 🌍 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:pass@localhost:5432/moviefi_db
JWT_SECRET=your_secret_key
JWT_EXPIRY=15m
MINIO_ENDPOINT=http://localhost:9000
AWS_S3_BUCKET=moviefi-bucket
```

### Mobile (.env)
```
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

Copy `.env.example` files and update with your values.

## 🧑‍💻 Development Workflow

1. **Start Backend**
   ```bash
   cd backend
   docker compose up
   # or pnpm run start:dev
   ```

2. **Start Mobile**
   ```bash
   cd mobile-app
   pnpm install
   pnpm start
   ```

3. **View API Docs**
   - Open `http://localhost:3000/api/docs`

4. **Test Features**
   - Login: `test@example.com` / `password123`
   - Try recognition, search, favorites

## 🐛 Troubleshooting

### Backend Issues
- Check Docker is running: `docker ps`
- Clear database: `docker compose down -v`
- View logs: `docker compose logs -f api`

### Mobile Issues
- Clear cache: `expo prebuild --clean`
- Check backend URL in `.env`
- Verify backend is accessible

### API Connection Failed
- Ensure backend is running on `localhost:3000`
- Check `EXPO_PUBLIC_API_BASE_URL` is correct
- Look for CORS errors in browser console

## 📦 Build & Release

### Backend Release
```bash
# Merge to main branch
git push origin main

# Render auto-deploys from Docker
# Check deployment status in Render dashboard
```

### Mobile Release
```bash
# Update version in mobile-app/app.json
pnpm run build  # Creates production build

# For TestFlight (iOS)
pnpm run submit -- --profile=production

# For Play Store (Android)
pnpm run submit -- --profile=production
```

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/awesome`
2. Make changes and commit: `git commit -am "Add awesome feature"`
3. Push to branch: `git push origin feature/awesome`
4. Open pull request

## 📝 License

MIT License - see LICENSE file for details

## 🆘 Support

- Check README files in backend/ and mobile-app/ folders
- Review API documentation: `http://localhost:3000/api/docs`
- Check troubleshooting sections above
- Open GitHub issue with error details

## 🎯 Future Enhancements

- [ ] Real recognition provider integration
- [ ] Push notifications for recognition results
- [ ] Social sharing of favorite movies
- [ ] Watch history tracking
- [ ] Personalized recommendations
- [ ] Dark/Light theme toggle
- [ ] Offline mode support
- [ ] Multi-language support

---

**Built with ❤️ for movie enthusiasts**

Questions? Open an issue or check the documentation!
