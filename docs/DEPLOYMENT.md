# Movie-Fi Deployment Guide

Complete guide for deploying Movie-Fi to production environments.

## Table of Contents
1. [Backend Deployment (Render)](#backend-deployment-render)
2. [Mobile Deployment (EAS)](#mobile-deployment-eas)
3. [Pre-Deployment Checklist](#pre-deployment-checklist)
4. [Environment Setup](#environment-setup)
5. [Post-Deployment](#post-deployment)

---

## Backend Deployment (Render)

### Prerequisites
- Render account (free at render.com)
- GitHub repository with backend code
- Render Postgres in the same region as the API. Free compute is temporary and not suitable for durable production data.

### Step 1: Create Render Account
1. Visit [render.com](https://render.com)
2. Sign up with GitHub account
3. Connect GitHub repository

### Step 2: Create PostgreSQL Database

1. In the Render Dashboard, choose **New + → PostgreSQL**.
2. Set the database name to `moviefi-db`.
3. Select the **same region as the API web service** so the API can use Render's private network.
4. Choose a paid compute plan for production. Free databases do not receive Render logical backups and do not support integrated connection pooling.
5. Create the database and copy its **Internal Database URL** from the database's Connect menu for the API's `DATABASE_URL`.
6. Keep the database's public access restricted to the connections you need. Use the External Database URL only for tools outside Render; it requires TLS.

Start with the direct internal URL. Enable Render's integrated PgBouncer pool only if connection metrics or load show that the API needs it. Pooling is a paid feature and enabling it restarts the database, so schedule that change.

### Step 3: Create Web Service

1. Dashboard → New + → Web Service
2. Connect GitHub repository
3. Configure:
   - **Name:** `moviefi-api`
   - **Runtime:** Docker
   - **Root Directory:** `backend`
   - **Instance Type:** Free or Starter
   - **Dockerfile:** `./Dockerfile`
   - Set the service health check path to /api/health.
   - Leave Render's build and start command fields empty so it uses the Dockerfile.

### Step 4: Set Environment Variables

In Render dashboard → Environment tab:

```
# Set DATABASE_URL to the Render Postgres Internal Database URL from its Connect menu
JWT_SECRET=your_secure_random_secret_here
JWT_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
NODE_ENV=production
# Render supplies PORT. API_PORT=3000 is for local development only.
CORS_ORIGIN=https://your-web-client.example  # only needed for browser clients
RATE_LIMIT_TTL_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# S3 Configuration (AWS or MinIO)
AWS_S3_BUCKET=moviefi-bucket
AWS_S3_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
# For MinIO only, set MINIO_ENDPOINT=https://your-minio-host.example
```

### Step 5: Deploy

1. Render auto-deploys on push to main branch
2. Monitor deployment in Render dashboard
3. Check build logs for errors

### Verify Deployment

```bash
# Test API health
curl https://moviefi-api.onrender.com/api/health

# View Swagger docs
https://moviefi-api.onrender.com/api/docs
```

### Troubleshooting

**Build Fails:**
- Check logs: Dashboard → Build logs
- Verify package.json scripts
- Ensure Dockerfile is correct

**Database Connection Error:**
- Verify DATABASE_URL format
- Check database is running
- Test connection locally first

**CORS Errors:**
- Update CORS_ORIGIN environment variable
- Add the exact web client origin if you have a browser client; native mobile requests do not use browser CORS.

---

### Production Readiness Status

The backend now has a pnpm lockfile, a generated initial Prisma migration, a Docker health check, a real S3/MinIO presigned upload implementation, and a health endpoint E2E test. Production startup rejects weak JWT secrets and wildcard CORS, applies a global request limit, runs `prisma migrate deploy`, and listens on Render's `PORT`.

The API is deployed on Render at [moviefi-api.onrender.com](https://moviefi-api.onrender.com). The `/api/health` endpoint returned `{"status":"ok"}` on December 30, 2026. The live deploy uses commit `8618f96`; startup ran `prisma migrate deploy` and reported no pending migrations. The service is configured with the `backend` root directory and uses the Dockerfile in that directory.

The API currently uses the free `moviefi-db` database in Oregon, with its internal URL saved as `DATABASE_URL` on `moviefi-api`. It has 1 GB of storage and expires on January 29, 2027. Upgrade it before expiry for uninterrupted access; if it expires, Render provides a 14-day upgrade grace period before deleting its data. Free databases have no backups. For durable production data, use paid Render Postgres in the API region. Paid plans include point-in-time recovery; the Hobby workspace recovery window is 3 days and Pro or higher is 7 days. Keep a separate exported backup for longer retention. Begin with the direct internal URL and enable integrated PgBouncer only when connection load calls for it.

For the Docker service, Render runs the Dockerfile from the configured root directory. Keep the root at `backend` so the Docker build context contains the backend package and Prisma schema.

---
## Mobile Deployment (EAS)

### Prerequisites
- Node.js 22.13 or newer for the current Expo SDK
- EAS account (free at eas.expo.dev)
- GitHub account (for version control)
- Apple Developer account for iOS distribution
- Google Play Console developer account for Android distribution
- Public privacy policy URL and complete store listing material

### Step 1: Setup EAS

```bash
# Login to EAS
npx eas-cli login

# Create eas.json (if not exists)
npx eas-cli init
```

The EAS project must be linked to the Movie-Fi Expo account. Keep the generated
`extra.eas.projectId` and optional `owner` values in `app.json`; do not guess
these values or link the app to a personal account by default.

### Step 2: Configure app.json

Update `mobile-app/app.json`:

```json
{
  "expo": {
    "name": "Movie-Fi",
    "slug": "movie-fi",
    "version": "1.0.1",
    "ios": {
      "bundleIdentifier": "com.moviefi.app"
    },
    "android": {
      "package": "com.moviefi.app"
    }
  }
}
```

### Step 3: Create App Store Listing (iOS)

1. Visit [App Store Connect](https://appstoreconnect.apple.com)
2. Apps → New App
3. Configure:
   - **Name:** Movie-Fi
   - **Bundle ID:** com.moviefi.app
   - **SKU:** moviefi (any unique identifier)
   - **Platform:** iOS
4. Fill in all required metadata

### Step 4: Create Play Store Listing (Android)

1. Visit [Google Play Console](https://play.google.com/console)
2. Create new app
3. Configure:
   - **Name:** Movie-Fi
   - **Package name:** com.moviefi.app
   - **Type:** App
4. Fill in all required metadata

### Step 5: Build and Submit

```bash
cd mobile-app

# Update version
# The app config version is already set to `1.0.1`.

# Create build
pnpm run build

# Upload Android to internal testing and iOS to TestFlight
pnpm run submit
```

The production profile is configured to build an Android App Bundle and an iOS
device archive. It points the app at the live Render API and asks EAS to manage
monotonically increasing native build numbers. The Android submit profile sends
the bundle to the internal testing track. The iOS upload appears in TestFlight
after processing. Neither upload publishes a public store release or submits an
iOS version for App Review.

### Build Configuration (eas.json)

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "aab"
      }
    }
  },
  "submit": {
    "production": {
      "android": {
        "track": "internal"
      }
    }
  }
}
```


The production build profile sets `EXPO_PUBLIC_API_BASE_URL` to
`https://moviefi-api.onrender.com/api`. This URL is bundled into the mobile app
and is public configuration, not a secret. Store IDs and submission credentials
must come from the owner's Apple and Google accounts; do not commit credentials
or service-account JSON files. The project still needs the EAS project ID, store
records, signing credentials, listing metadata, screenshots, and privacy
disclosures before a complete store release.

### Store review prerequisites

- Publish a privacy policy at a stable HTTPS URL and make it easy to reach from
  the app. Describe data collection, uses, third-party sharing, retention, and
  deletion based on the actual production behavior.
- Complete the app privacy declarations in App Store Connect and the Data safety
  form in Play Console.
- Add accurate store descriptions, support contact, age rating, screenshots, and
  reviewer instructions. Do not describe movie recognition as production-ready
  while the backend still uses its mock recognition provider.
- Test the installed app on real devices. New Google Play personal developer
  accounts may have a closed-testing requirement before production access.
- Submit builds for store review only after the owner has reviewed the final
  metadata and declarations. EAS upload alone does not publish the app.
### Verify Mobile Deployment

1. **TestFlight (iOS):**
   - Check App Store Connect
   - Invite testers
   - Review feedback

2. **Play Store Internal Testing:**
   - Check Google Play Console
   - Add testers
   - Review feedback

3. **Production Release:**
   - Submit for review
   - Wait for approval (typically 24-48 hours)
   - Release when approved

---

## Pre-Deployment Checklist

### Backend
- [x] Backend health E2E test added and run: `pnpm run test:e2e`
- [ ] No console errors or warnings
- [x] Initial Prisma migration generated and applied by Render's production startup
- [ ] Environment variables configured
- [x] Docker image built and deployed on Render; `/api/health` returned `{"status":"ok"}`
- [ ] API response times acceptable
- [x] Global backend rate limit configured (100 requests per minute by default)
- [ ] Error handling comprehensive
- [x] NestJS application and upload logs configured
- [x] Production CORS rejects wildcard origins; set `CORS_ORIGIN` for browser clients

### Mobile
- [ ] All screens tested on device
- [ ] API endpoints working
- [ ] Authentication flow tested
- [x] Mobile audio and image flows use authenticated presigned uploads; test against the configured S3/MinIO bucket on a device
- [ ] Offline handling implemented
- [x] Media upload failures show actionable messages; review the full app on devices
- [x] Media upload and recognition screens show progress; device review remains
- [x] Microphone and camera permissions are requested by the capture flows
- [ ] Icons and assets optimized
- [x] App version set to `1.0.1`

### Database
- [ ] Create paid Render Postgres in the same region as the API and set `DATABASE_URL` to its internal URL
- [ ] Apply and verify Prisma migrations in staging before production
- [ ] Confirm the paid database's point-in-time recovery window and run a restore drill
- [ ] Export logical backups and retain a copy outside Render for long-term recovery
- [ ] Review connection metrics; enable integrated PgBouncer only if the workload needs it
- [ ] Review indexes against actual query patterns
- [ ] Seed production only with intentional, safe data

### Security
- [ ] JWT secret strong (32+ chars)
- [ ] Database password strong
- [ ] HTTPS enforced
- [ ] CORS properly configured
- [ ] Sensitive data not logged
- [ ] API keys not in code
- [ ] Environment variables used for secrets

### Documentation
- [x] README and local setup guides updated
- [x] Swagger documents upload and recognition request bodies
- [x] Render and EAS deployment steps documented
- [ ] Troubleshooting guide complete

---

## Environment Setup

### Render Environment Variables

**Security Best Practices:**
1. Use unique secrets for production
2. Rotate secrets regularly
3. Store backups securely
4. Never commit .env files

**Generate JWT Secret:**
```bash
# macOS/Linux
openssl rand -base64 32

# Windows (PowerShell)
[Convert]::ToBase64String([byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### Database Backup

Paid Render Postgres databases include point-in-time recovery (PITR). The recovery window is 3 days on Hobby workspaces and 7 days on Pro or higher. Free compute databases do not receive Render logical backups. Render retains created logical exports for seven days, so download or copy exports to separate storage when longer retention is required.

Before production:
1. Check the recovery window shown for the database in the Render Dashboard.
2. Create a logical export and store a protected copy outside the database service.
3. Practice restoring an export into a separate database and verify the app can read the restored data.
4. Record who can access backup files and how credentials are protected.

### Monitoring

**Render Metrics:**
- CPU usage
- Memory usage
- Disk usage
- Network I/O
- Error rates

**View Logs:**
```bash
# SSH into Render service
render logs --service moviefi-api

# Stream live logs
render logs --service moviefi-api --follow
```

---

## Post-Deployment

### Smoke Tests

```bash
# Test API
curl https://moviefi-api.onrender.com/api/health

# Test auth
curl -X POST https://moviefi-api.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"YOUR_STAGING_EMAIL","password":"YOUR_STAGING_PASSWORD"}'

# Test search
curl https://moviefi-api.onrender.com/api/search?q=test
```

### Update Mobile Backend URL

For local development, set this in `mobile-app/.env`. For EAS builds, set the same variable in the EAS `production` environment:
```
EXPO_PUBLIC_API_BASE_URL=https://moviefi-api.onrender.com/api
```

### Monitor Performance

1. **Render Dashboard:**
   - Check CPU/memory usage
   - Monitor error rates
   - Review response times

2. **Mobile Analytics:**
   - Track user engagement
   - Monitor crash rates
   - Review user feedback

3. **Error Tracking:**
   - Setup Sentry for backend
   - Setup Sentry for mobile
   - Create alerts for critical errors

### Scaling

**If Backend Load is High:**
1. Upgrade Render plan
2. Add database read replicas
3. Implement caching (Redis)
4. Optimize slow queries

**If Mobile App is Slow:**
1. Optimize images
2. Reduce API payload
3. Implement pagination
4. Add request caching

---

## Troubleshooting Deployment

### Backend Build Fails

```bash
# Check Dockerfile
docker build -f backend/Dockerfile .

# Check build logs in Render
# Common issues:
# - Missing environment variables
# - Node version mismatch
# - Missing dependencies
```

### Database Connection Error

```bash
# Test connection
psql your_database_url

# Check DATABASE_URL format:
# postgresql://user:password@host:5432/database

# Verify from Render dashboard
```

### Mobile App Won't Connect

```bash
# Check backend URL
console.log(process.env.EXPO_PUBLIC_API_BASE_URL)

# Test endpoint
curl https://moviefi-api.onrender.com/api/health

# Check CORS settings
```

### App Store Rejection

Common reasons:
- Privacy policy missing/incorrect
- Missing app icon or screenshots
- Unclear app description
- Excessive ads or spam
- Broken functionality

Solution:
1. Review App Store guidelines
2. Update app metadata
3. Test thoroughly before resubmit

---

## Rollback Procedure

### Backend Rollback

```bash
# Render automatically keeps previous deploys
# Go to Render Dashboard
# Select deployment to rollback to
# Click "Redeploy"
```

### Mobile Rollback

```bash
# Remove from app stores if critical bug
# Push new version with bug fix
# Resubmit for review
# Users auto-update (if app store allows)
```

---

## Production Maintenance

### Regular Tasks
- [ ] Monitor error rates daily
- [ ] Review user feedback weekly
- [ ] Update dependencies monthly
- [ ] Audit logs quarterly
- [ ] Test disaster recovery annually

### Update Procedure
1. Test locally
2. Create feature branch
3. Submit pull request
4. Review and merge
5. Render auto-deploys
6. Monitor for errors
7. Rollback if needed

---

## Support & Resources

- [Render Docs](https://render.com/docs)
- [EAS Build Docs](https://docs.expo.dev/build)
- [App Store Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Play Store Guidelines](https://play.google.com/about/play-policies/)

---

For more info, see:
- [Architecture Guide](./ARCHITECTURE.md)
- [Backend README](../backend/README.md)
- [Mobile README](../mobile-app/README.md)



