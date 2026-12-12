# Japam Sadhana — MongoDB Atlas (`M0`), Google OAuth, Cloudflare & Sentry Spec

## Exact File Paths for Your Configuration

1. **Backend Secrets (`C:\Users\Mahajan\Desktop\counter\backend\.env`):**
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=japam_sadhana
PORT=3000
AUTH_SECRET=<long-random-64-char-secret>

GOOGLE_CLIENT_ID=<your-web-client-id>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<your-web-client-secret>
GOOGLE_REDIRECT_URI=http://localhost:3000/api/v1/auth/google/callback
```

2. **Mobile Client Config (`C:\Users\Mahajan\Desktop\counter\.env`):**
```env
# Local Android Emulator (with `adb reverse tcp:3000 tcp:3000`):
EXPO_PUBLIC_API_URL=http://localhost:3000
# Production Cloudflare HTTPS API:
# EXPO_PUBLIC_API_URL=https://api.yourdomain.com

# Sentry Crash Monitoring (5,000 free errors/month):
EXPO_PUBLIC_SENTRY_DSN=
```

---

## Zero-Leak Security Architecture

1. **No Secrets in the Mobile Binary:** `backend/.env` (`MONGODB_URI`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`) and `atlas-credentials.env` are ignored by `.gitignore` and never prefixed with `EXPO_PUBLIC_`. Metro only bundles `src/`.
2. **Guest-First + "Continue with Google" Upgrade:**
   - Every user gets a local Unique Sanctuary ID (`usr_<uuid>`) and fast `AsyncStorage` caching.
   - If the user taps **Continue as Guest**, no login is required and nothing is uploaded to MongoDB.
   - If the user taps **Continue with Google**, `expo-web-browser` opens the backend-brokered Google OAuth flow (`/api/v1/auth/google/start` -> Google -> `/api/v1/auth/google/callback`), returns a 60-second single-use `ticket`, exchanges it via `POST /api/v1/auth/google/exchange` along with `guestUserId`, and stores the signed `HS256` Bearer token in **`expo-secure-store`** (Android Keystore / iOS Keychain).
3. **Owner-Only Authorization & Error Redaction:**
   - All `/api/v1/users/:userId/*` routes verify `req.auth.sub === req.params.userId`.
   - Error responses return safe messages only — never stack traces or database strings.
4. **Cloudflare Free Protection (Recommended for Production):**
   - **DNS + Free SSL (Full Strict)** in front of `api.yourdomain.com` + DDoS mitigation.
   - **WAF Rate Limiting Rules** (free tier) on `/api/v1/auth/*` to protect login & database from bots.
   - **Cloudflare R2** (10 GB/month free, $0 egress) for future temple audio tracks & sacred store product images.
5. **Sentry Crash Monitoring (`@sentry/react-native` — 5,000 events/month free):**
   - Captures JS render crashes (`Sentry.GlobalErrorBoundary`), unhandled rejections, and native crashes (in EAS builds).
   - `beforeSend` scrubs emails/headers (attaching only anonymous `usr_...` ID) and filters out expected offline `Network request failed` / `AbortError` noise so your 5,000/month quota is preserved for real crashes.

---

## MongoDB Collections (`M0` Free Tier — 512 MB)

1. **`users`** — `{ userId, googleSub, email, authProvider, linkedGuestIds, createdAt, updatedAt }`
2. **`sadhana_states`** — `{ userId, updatedAt, stats, mantras, preferences, activeSession, consent }` (~5 KB/user)
3. **`consent_logs`** — Audit trail of consent toggles (`cloudSyncConsent`, `personalizationInterestConsent`, `acceptedTermsAndPrivacy`, `policyVersion`)
4. **`interest_events`** — Future Sacred Store click/view signals (strictly opt-in via `personalizationInterestConsent`, 180-day TTL index)
