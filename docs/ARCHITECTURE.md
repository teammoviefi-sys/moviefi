# Movie-Fi Architecture

## System Overview

Movie-Fi is a distributed system consisting of three main components:

```
┌─────────────────────────────────────────────────────────────┐
│                   Movie-Fi System                            │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────┐      ┌───────────────────────┐   │
│  │   Mobile App         │      │   Backend API         │   │
│  │ (React Native/Expo)  │◄────►│   (NestJS)            │   │
│  │                      │      │                       │   │
│  │ • Authentication     │      │ • JWT Auth            │   │
│  │ • Recording/Upload   │      │ • Recognition Service │   │
│  │ • Search             │      │ • Search & Database   │   │
│  │ • Favorites          │      │ • File Storage        │   │
│  └──────────────────────┘      │ • Swagger Docs        │   │
│                                 └──────────┬────────────┘   │
│                                            │                 │
│                         ┌──────────────────┼──────────────┐  │
│                         │                  │              │  │
│                    ┌────▼─────┐   ┌────────▼──┐   ┌──────▼─┐│
│                    │PostgreSQL │   │  AWS S3/  │   │Recognition
│                    │ Database  │   │  MinIO    │   │ Services
│                    │           │   │ (Storage) │   │(Mocked)
│                    └───────────┘   └───────────┘   └────────┘│
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Mobile Application (React Native + Expo)

**Purpose:** Cross-platform client for iOS and Android

**Key Layers:**
- **UI Layer** - Screens and components for user interaction
- **Navigation Layer** - React Navigation for stack/tab navigation
- **State Management** - React Context for auth and favorites
- **API Layer** - Axios-based HTTP client with interceptors

**Data Flow:**
```
User Input
   ↓
Screen Component
   ↓
Context Hook
   ↓
API Service (with Auth)
   ↓
Backend API
   ↓
Response → Update State/UI
```

**Authentication Flow:**
1. User registers/logs in with email/password
2. Backend returns accessToken + refreshToken
3. Tokens stored in AsyncStorage
4. AccessToken added to all API requests
5. Token auto-refreshed on 401 response

### 2. Backend API (NestJS)

**Purpose:** Core business logic and data management

**Key Modules:**

#### Auth Module
- User registration and login
- JWT token generation and validation
- Password hashing with bcrypt
- Refresh token support

#### Recognition Module
- Audio recognition (mocked)
- Image recognition (mocked)
- Job status tracking
- Result caching

#### Movies Module
- Movie database operations
- Metadata management (title, cast, year, etc.)
- Favorite count tracking

#### Search Module
- Full-text movie search
- Autocomplete suggestions
- Case-insensitive matching

#### Users Module
- Favorite management (add/remove)
- User profile operations
- Favorite list retrieval

#### Upload Module
- Signed URL generation for S3
- File upload verification
- Storage integration

**Request Flow:**
```
HTTP Request (with JWT)
   ↓
CORS Check
   ↓
Auth Guard (JWT validation)
   ↓
Input Validation (class-validator)
   ↓
Service Logic
   ↓
Prisma ORM → PostgreSQL
   ↓
Response (JSON)
```

### 3. Database (PostgreSQL)

**Data Models:**

```
User
├── id (PK)
├── email (UNIQUE)
├── passwordHash
├── socialId (nullable)
├── socialProvider (nullable)
└── timestamps

Movie
├── id (PK)
├── title
├── posterUrl
├── synopsis
├── cast
├── year
├── tmdbId (UNIQUE, nullable)
├── imdbId (UNIQUE, nullable)
└── timestamps

RecognitionJob
├── id (PK)
├── userId (FK)
├── mediaType (audio|image|video)
├── mediaUrl
├── status (pending|processing|completed|failed)
├── recognizedMovieId (FK, nullable)
├── confidence (0-1)
├── errorMessage (nullable)
└── timestamps

Favorite
├── id (PK)
├── userId (FK)
├── movieId (FK)
├── timestamps
└── UNIQUE(userId, movieId)
```

**Relationships:**
- User → Many RecognitionJobs
- User → Many Favorites
- Movie → Many RecognitionJobs
- Movie → Many Favorites

### 4. Storage (S3 / MinIO)

**Purpose:** Store media files (audio, images)

**Structure:**
```
moviefi-bucket/
├── audio/
│   ├── <timestamp>-<filename>.wav
│   └── <timestamp>-<filename>.m4a
├── images/
│   ├── <timestamp>-<filename>.jpg
│   └── <timestamp>-<filename>.png
└── uploads/
    └── <timestamp>-<filename>.*
```

**Features:**
- Pre-signed URLs for secure uploads
- Automatic cleanup (lifecycle policies)
- Server-side encryption
- Least-privilege IAM roles

## Data Flow Diagrams

### Recognition Flow

```
Mobile: User records audio
   │
   ├─► Compress audio
   ├─► Get signed upload URL from backend
   ├─► Upload to S3/MinIO
   └─► Call /api/recognize/audio with file URL
       │
       Backend:
       ├─► Create RecognitionJob (status: processing)
       ├─► Queue async task (mocked)
       └─► Respond with jobId
   │
Mobile: Poll /api/recognize/jobs/:jobId
   │
   Backend (async):
   ├─► Process media (mocked recognition)
   ├─► Search movie database
   ├─► Update RecognitionJob (status: completed)
   └─► Store result with confidence score
   │
Mobile: Get result
   ├─► Display movie details
   ├─► Option to add to favorites
   └─► Save locally
```

### Search Flow

```
Mobile: User enters search query
   │
   ├─► Call /api/search?q=query
   │
   Backend:
   ├─► Validate input
   ├─► Query PostgreSQL (case-insensitive LIKE)
   ├─► Limit results (20 by default)
   └─► Return matching movies
   │
Mobile: Display results
   ├─► Show movie cards
   ├─► User clicks movie
   └─► Navigate to detail screen
```

### Favorites Flow

```
Mobile: User clicks "Add to Favorites"
   │
   ├─► Call POST /api/users/favorites {movieId}
   │
   Backend:
   ├─► Verify user is authenticated
   ├─► Check movie exists
   ├─► Create Favorite record
   └─► Return movie details
   │
Mobile:
   ├─► Update local state
   ├─► Save to AsyncStorage
   ├─► Show success toast
   └─► Persist across sessions
```

## Security Architecture

### Authentication
- JWT tokens with 15m expiry
- Refresh tokens with 7d expiry
- Tokens stored securely in AsyncStorage (mobile)
- Auto-refresh on expired token

### Authorization
- Protected routes with JwtAuthGuard
- User can only access their own data
- Row-level security on database queries

### Data Protection
- Passwords hashed with bcrypt (10 rounds)
- HTTPS enforced in production
- CORS restricted to mobile app domains
- Input validation on all endpoints
- SQL injection prevention (Prisma ORM)

### File Storage
- Pre-signed URLs (temporary access)
- Files marked private by default
- Automatic cleanup (7-day lifecycle)
- Server-side encryption enabled
- Least-privilege IAM policies

## Deployment Architecture

### Local Development
```
Docker Host
├── PostgreSQL Container
├── MinIO Container (S3-compatible)
└── NestJS API Container

Mobile
└── Expo Dev Server
```

### Production
```
Render (Backend)
├── Web Service (NestJS)
├── PostgreSQL Database
└── Environment Variables

EAS (Mobile)
├── iOS App Store
└── Google Play Store

AWS (Storage)
└── S3 Bucket
```

## Performance Considerations

### Database
- Indexes on `userId`, `movieId`, `status`
- Connection pooling
- Query optimization with Prisma

### API
- Response caching with HTTP headers
- Pagination support (skip/take)
- Efficient JSON serialization

### Mobile
- AsyncStorage for local caching
- Lazy loading of screens
- Image compression before upload
- 30-second max audio recording

### Recognition
- Async job processing (non-blocking)
- Confidence scoring
- Error handling and retry logic

## Scalability

### Horizontal Scaling
- Stateless API services
- Database read replicas
- S3 global distribution

### Vertical Scaling
- PostgreSQL optimization
- Connection pooling tuning
- Cache layer (Redis) optional

### Future Enhancements
- Message queue (Bull/RabbitMQ)
- WebSocket support for live recognition
- Cache layer (Redis/Memcached)
- CDN for static assets
- Multi-region deployment

## Technology Rationale

| Component | Technology | Why |
|-----------|-----------|-----|
| Frontend | React Native + Expo | Cross-platform, rapid development, one codebase |
| Backend | NestJS | Enterprise structure, TypeScript, ORM support |
| Database | PostgreSQL | Reliable, scalable, JSON support, transactions |
| Storage | S3/MinIO | Scalable, cost-effective, CDN integration |
| Auth | JWT | Stateless, scalable, standard |
| ORM | Prisma | Type-safe, auto-migrations, great DX |

## Monitoring & Logging

### Backend
- Structured logging to stdout
- Request/response logging
- Error tracking integration

### Mobile
- Analytics on key user events
- Crash reporting (Sentry, etc.)
- Performance monitoring

### Production
- Uptime monitoring
- Error rate alerts
- Performance metrics
- Log aggregation

---

For deployment details, see [DEPLOYMENT.md](./DEPLOYMENT.md)
For API reference, see [API_REFERENCE.md](./API_REFERENCE.md)
