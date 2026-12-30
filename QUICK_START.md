# Movie-Fi Quick Start Guide

Get Movie-Fi running in 5 minutes!

## Prerequisites
- Docker Desktop installed (or Node.js 22.13+)
- pnpm
- Git

## 🚀 Option 1: With Docker (Easiest)

```bash
# 1. Start Backend
cd backend
docker compose up
# Wait for all services to start (PostgreSQL, MinIO, API)

# 2. Seed Database (in new terminal)
docker exec moviefi-api pnpm run db:seed

# 3. Verify Backend
curl http://localhost:3000/api/health
# Should return: {"status":"ok","timestamp":"...","service":"Movie-Fi API"}

# 4. Start Mobile (in new terminal)
cd mobile-app
pnpm install
pnpm start

# 5. Open in Expo Go
# Scan QR code with your phone or press 'i' (iOS) / 'a' (Android)
```

## 🚀 Option 2: Without Docker

```bash
# 1. Setup Backend
cd backend
pnpm install
pnpm run start:dev
# API runs on http://localhost:3000

# 2. Setup Mobile (in new terminal)
cd mobile-app
pnpm install
pnpm start
# Scan QR code to open in Expo Go

# 3. Test Login
# Email: test@example.com
# Password: password123
```

## ✅ What to Try First

### Test the API
```bash
# In browser or terminal:
http://localhost:3000/api/docs
# Full Swagger API documentation

# Search for a movie:
curl http://localhost:3000/api/search?q=inception
```

### Test the Mobile App
1. **Login Screen**
   - Use: test@example.com / password123
   - Or create new account

2. **Home Screen**
   - Try "Search" mode
   - Search for "Inception" or "Dark Knight"

3. **Movie Detail**
   - Click a movie result
   - Add to Favorites
   - Favorites persist across app restarts

4. **Profile Screen**
   - See your email
   - Logout button

## 📁 Key Files to Know

### Backend
- API: `backend/src/main.ts`
- Auth: `backend/src/auth/auth.service.ts`
- Search: `backend/src/search/search.service.ts`
- Database: `backend/prisma/schema.prisma`
- Docker: `backend/Dockerfile` & `docker-compose.yml`

### Mobile
- Root: `mobile-app/src/App.tsx`
- Login: `mobile-app/src/screens/Auth/LoginScreen.tsx`
- Search: `mobile-app/src/screens/Recognition/KeywordSearchScreen.tsx`
- API: `mobile-app/src/services/api.ts`

## 🔧 Common Commands

```bash
# Backend
cd backend
pnpm run start:dev        # Start dev server
pnpm test                 # Run unit tests
pnpm run lint             # Check code style
pnpm run format           # Fix code formatting
npx prisma studio       # View database GUI
docker compose up        # Start all services
docker compose down      # Stop services

# Mobile
cd mobile-app
pnpm start                # Start Expo dev server
pnpm run ios              # Build for iOS
pnpm run android          # Build for Android
pnpm test                 # Run tests
pnpm run lint             # Check code style
```

## 🔐 Test Credentials

```
Email: test@example.com
Password: password123

Or create your own account via the Register screen
```

## 🎬 Feature Demo

### Keyword Search (Working Now)
1. Login with test credentials
2. Go to Search tab → Search mode
3. Type "Inception"
4. Click result to see details
5. Add to Favorites

### Audio Recognition (UI Ready, Mocked)
1. Go to Search tab → Microphone mode
2. Tap the microphone button
3. Currently returns mocked result (ready for integration)

### Favorites (Working Now)
1. Search for a movie
2. Click "Add to Favorites"
3. Go to Favorites tab to see saved movies
4. Favorites persist across app restarts

## 📚 Documentation

- **Full Setup:** See README.md
- **Backend Details:** backend/README.md
- **Mobile Details:** mobile-app/README.md
- **Architecture:** docs/ARCHITECTURE.md
- **Deployment:** docs/DEPLOYMENT.md
- **This Summary:** IMPLEMENTATION_SUMMARY.md

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check if port 3000 is in use
lsof -i :3000

# Clear Docker
docker compose down -v
docker compose up

# Check logs
docker compose logs -f api
```

### Mobile can't connect
```bash
# Verify backend is running
curl http://localhost:3000/api/health

# Check .env file exists
ls mobile-app/.env

# Should have:
REACT_APP_API_BASE_URL=http://localhost:3000/api
```

### Database error
```bash
# Reset database
docker compose exec api npx prisma migrate reset
docker compose exec api pnpm run db:seed
```

## 🚀 Next: Deploy to Production

Ready to go live?

1. **Backend to Render**
   - See `docs/DEPLOYMENT.md`
   - Takes ~5 minutes

2. **Mobile to App Stores**
   - See `docs/DEPLOYMENT.md`
   - Requires developer accounts

## 💡 Pro Tips

1. **View API Docs:** http://localhost:3000/api/docs
2. **Database GUI:** Run `npx prisma studio` in backend folder
3. **Clear Mobile Cache:** Shift+Q in Expo CLI
4. **View Logs:** `docker compose logs -f`
5. **Seed Data:** `docker exec moviefi-api pnpm run db:seed`

## 📞 Need Help?

Check these files in order:
1. This file (QUICK_START.md)
2. README.md (project overview)
3. backend/README.md (API help)
4. mobile-app/README.md (app help)
5. docs/ARCHITECTURE.md (system design)

---

**Enjoy building with Movie-Fi!** 🎬
