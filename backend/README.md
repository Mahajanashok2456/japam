# Japam Sadhana Backend API (MongoDB Free Tier + Google OAuth)

## Where to paste your MongoDB & Google Secrets
Open:
`C:\Users\Mahajan\Desktop\counter\backend\.env`

Paste your MongoDB Atlas connection string, Google OAuth credentials, and a strong random `AUTH_SECRET`:
```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=japam_sadhana
PORT=3000
AUTH_SECRET=<64-char-random-secret>

GOOGLE_CLIENT_ID=<your-web-client-id>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<your-web-client-secret>
GOOGLE_REDIRECT_URI=http://localhost:3000/api/v1/auth/google/callback
```

## Security Guarantees
- `backend/.env` is listed in `.gitignore` so secrets are never pushed to Git.
- Expo / Metro only bundles the mobile app inside `src/`, so `backend/.env` is **never** included in the Android APK or iOS IPA.
- Google OAuth tokens are exchanged server-side; the redirect back to the app only carries a 60-second single-use `ticket`, never a session JWT.
- Every Japa data route verifies a signed `Bearer` token and enforces `token.sub === req.params.userId`, preventing any user from reading or modifying another user's counts.

## Run Locally for Android Emulator Testing
Google OAuth allows `http://localhost:3000/...` (whereas private IPs like `10.0.2.2` are rejected by Google OAuth).
Run ADB port forwarding so the Android Emulator reaches your PC on `localhost:3000`:
```bash
adb reverse tcp:3000 tcp:3000
cd backend
npm install
npm start
```
Then in the Expo app root `.env` (`C:\Users\Mahajan\Desktop\counter\.env`), set:
```env
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_SENTRY_DSN=
```
(In production, deploy behind Cloudflare HTTPS and set `EXPO_PUBLIC_API_URL=https://api.yourdomain.com` and `GOOGLE_REDIRECT_URI=https://api.yourdomain.com/api/v1/auth/google/callback`.)
