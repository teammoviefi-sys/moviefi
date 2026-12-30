# Movie-Fi Backend API

A NestJS API for Movie-Fi accounts, movie search, favorites, user-scoped uploads, and mocked recognition jobs.

## Quick Start

### Prerequisites
- Node.js 22.13+
- Docker & Docker Compose (recommended for local development)
- PostgreSQL 16+ (if not using Docker)

### Using Docker (Recommended)

```bash
# Copy environment file
cp .env.example .env

# Start all services
docker compose up

# In another terminal, run migrations
# The container runs database migrations during startup.
docker exec moviefi-api pnpm run db:seed
```

API will be available at `http://localhost:3000`
Swagger Docs: `http://localhost:3000/api/docs`
For device testing, set `MINIO_PUBLIC_ENDPOINT` in `backend/.env` to an address the device can reach. The Compose default is `http://localhost:9000`; Android emulators usually need `http://10.0.2.2:9000`, while a physical phone needs your computer's LAN IP and an open port. Keep `MINIO_ENDPOINT=http://minio:9000` for traffic from the API container to MinIO.

### Local Development (Without Docker)

```bash
# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
pnpm run db:migrate

# Seed sample data
pnpm run db:seed

# Start dev server
pnpm run start:dev
```

## Project Structure

```
backend/
├── src/
│   ├── auth/           # Authentication & JWT
│   ├── recognition/    # Audio/Image recognition (mocked)
│   ├── movies/         # Movie database
│   ├── users/          # User favorites & profile
│   ├── search/         # Movie search
│   ├── upload/         # File upload & S3 integration
│   ├── database/       # Prisma service
│   └── main.ts         # Application entry
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── seed.ts         # Sample data
├── test/               # E2E tests
├── docker-compose.yml
├── Dockerfile
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout (optional)

### Recognition
- `POST /api/recognize/audio` - Recognize movie from audio
- `POST /api/recognize/image` - Recognize movie from image
- `GET /api/recognize/jobs/:id` - Check recognition job status

### Search
- `GET /api/search?q=query` - Search movies by title/cast
- `GET /api/search/suggestions?q=query` - Get search suggestions

### Movies
- `GET /api/movies` - List all movies
- `GET /api/movies/:id` - Get movie details

### Favorites
- `GET /api/users/favorites` - Get user's favorite movies
- `POST /api/users/favorites` - Add movie to favorites
- `DELETE /api/users/favorites/:movieId` - Remove from favorites
- `GET /api/users/favorites/:movieId` - Check if favorited

### Health
- `GET /api/health` - API health status

## Environment Variables

See `.env.example` for full list. Key variables:

```
DATABASE_URL=postgresql://user:password@localhost:5432/moviefi_db
JWT_SECRET=your_secret_key_here
JWT_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
MINIO_ENDPOINT=http://localhost:9000
AWS_S3_BUCKET=moviefi-bucket
```

## Testing

```bash
# Unit tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage
pnpm test:cov

# E2E tests
pnpm run test:e2e
```

## Database

### Migrations

```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Deploy migrations
pnpm run db:migrate

# Reset database (dev only)
npx prisma migrate reset
```

### Seed Data

Sample movies and users are included in `prisma/seed.ts`:

```bash
pnpm run db:seed
```

Test user: `test@example.com` / `password123`

## Recognition Services (Mocked)

The recognition service is **mocked by default** for development. To integrate real providers:

### Audio Recognition
**Current:** Returns random movie from database
**Real providers:**
- [AssemblyAI](https://www.assemblyai.com/) - Transcribe audio to text
- [ACRCloud](https://www.acrcloud.com/) - Music/movie recognition
- [Shazam API](https://www.shazam.com/api) - Music recognition

**Integration example:**
```typescript
// In recognition.service.ts, replace processAudioMock with:
const transcript = await assemblyai.transcripts.transcribe({ audio: audioUrl });
// Use transcript to search movie database
```

### Image Recognition
**Current:** Returns random movie from database
**Real providers:**
- [Google Vision API](https://cloud.google.com/vision)
- [AWS Rekognition](https://aws.amazon.com/rekognition/)
- [Cloudinary](https://cloudinary.com/) - Image analysis

**Integration example:**
```typescript
// In recognition.service.ts, replace processImageMock with:
const result = await googleVision.annotateImage({ image: imageUrl });
// Analyze labels and text to search movies
```

## Deployment

### Deploy to Render

1. Create Render account and link GitHub repo
2. Create new Web Service from Dockerfile
3. Add environment variables in Render dashboard
4. Create PostgreSQL database add-on
5. Deploy!

See `DEPLOYMENT.md` for detailed steps.

## Linting & Formatting

```bash
# Lint
pnpm run lint

# Format
pnpm run format
```

## Logging

Logs are sent to stdout. In production, configure a logging service like:
- Sentry for error tracking
- CloudWatch for log aggregation
- DataDog for monitoring

## Security Considerations

- Passwords hashed with bcrypt (10 rounds)
- JWT-based stateless authentication
- CORS enabled for mobile app domains
- Input validation on all endpoints
- Rate limiting on auth endpoints (optional)
- File uploads verified and scanned

## Common Issues

### Database connection fails
- Check DATABASE_URL is correct
- Ensure PostgreSQL is running
- Verify network connectivity

### Recognition jobs timeout
- Increase timeout in `recognition.service.ts`
- Check Prisma is connected to database
- Review console logs for errors

### File upload fails
- Verify S3/MinIO is running and accessible
- Check bucket exists and permissions are correct
- Ensure file size under 100MB limit

## Support

For issues and questions:
1. Check console logs: `docker compose logs -f api`
2. Review Swagger docs: `http://localhost:3000/api/docs`
3. Open issue on GitHub with stack traces

## License

MIT
