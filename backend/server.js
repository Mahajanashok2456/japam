require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

function cleanEnv(value, fallback = '') {
  const trimmed = (value || fallback).trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

const app = express();
const PORT = Number(process.env.PORT || 3000);
const MONGODB_URI = cleanEnv(process.env.MONGODB_URI);
const MONGODB_DB_NAME = cleanEnv(process.env.MONGODB_DB_NAME, 'japam_sadhana');
const AUTH_SECRET = cleanEnv(process.env.AUTH_SECRET);
const CORS_ORIGIN = cleanEnv(process.env.CORS_ORIGIN, '*');

const GOOGLE_CLIENT_ID = cleanEnv(process.env.GOOGLE_CLIENT_ID);
const GOOGLE_CLIENT_SECRET = cleanEnv(process.env.GOOGLE_CLIENT_SECRET);
const GOOGLE_REDIRECT_URI = cleanEnv(
  process.env.GOOGLE_REDIRECT_URI,
  `http://localhost:${PORT}/api/v1/auth/google/callback`
);

if (!MONGODB_URI) {
  console.error(
    '[Naam Jaap API] Missing MONGODB_URI. Paste your MongoDB URL into backend/.env before starting the server.'
  );
  process.exit(1);
}

if (!AUTH_SECRET || AUTH_SECRET.length < 16) {
  console.error(
    '[Naam Jaap API] AUTH_SECRET must be at least 16 characters long in backend/.env.'
  );
  process.exit(1);
}

// Security headers (no stack/server fingerprint leakage)
app.disable('x-powered-by');
app.set('trust proxy', 1); // Respect X-Forwarded-For when running behind Cloudflare
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((s) => s.trim()),
  })
);
app.use(express.json({ limit: '512kb' }));
app.use(express.static(path.join(__dirname, '../website')));

// Lightweight in-memory rate limiter for auth routes (prevents abuse)
const authRateMap = new Map();
function authRateLimit(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 30;
  const entry = authRateMap.get(ip);

  if (!entry || now > entry.resetAt) {
    authRateMap.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }

  entry.count += 1;
  if (entry.count > maxAttempts) {
    return res.status(429).json({
      error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
    });
  }
  return next();
}

function isAllowedAppRedirectUri(uri) {
  if (!uri || typeof uri !== 'string' || uri.length > 512) return false;
  return (
    uri.startsWith('exp://') ||
    uri.startsWith('japamapp://') ||
    uri.startsWith('http://localhost:') ||
    uri.startsWith('http://localhost/') ||
    uri.startsWith('http://127.0.0.1:') ||
    uri.startsWith('https://')
  );
}

function appendQueryParams(baseUri, params) {
  const url = new URL(baseUri);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function signOAuthState(redirectUri) {
  const payload = Buffer.from(
    JSON.stringify({
      redirectUri,
      nonce: crypto.randomBytes(12).toString('hex'),
      exp: Date.now() + 5 * 60 * 1000, // 5 min TTL
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOAuthState(state) {
  if (!state || typeof state !== 'string') return null;
  const parts = state.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.exp || Date.now() > decoded.exp || !isAllowedAppRedirectUri(decoded.redirectUri)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function signAuthToken(userId, email, authProvider = 'google') {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      email,
      provider: authProvider,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 30, // 30 days
    })
  ).toString('base64url');
  const data = `${header}.${payload}`;
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const data = `${header}.${payload}`;
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.sub || !decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

async function verifyGoogleIdToken(idToken) {
  if (!idToken || !GOOGLE_CLIENT_ID) return null;
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  );
  if (!res.ok) return null;
  const info = await res.json();
  if (
    info.aud !== GOOGLE_CLIENT_ID ||
    String(info.email_verified) !== 'true' ||
    !info.sub ||
    !info.email
  ) {
    return null;
  }
  const fullName =
    (info.name && String(info.name).trim()) ||
    [info.given_name, info.family_name].filter(Boolean).join(' ').trim() ||
    undefined;
  return {
    googleSub: String(info.sub),
    email: normalizeEmail(info.email),
    name: fullName,
    picture: info.picture ? String(info.picture) : undefined,
  };
}

function toLetters(index) {
  let n = index;
  let letters = '';
  while (n >= 0) {
    letters = String.fromCharCode(65 + (n % 26)) + letters;
    n = Math.floor(n / 26) - 1;
  }
  return letters;
}

// 1..99 -> 001..099, 100..198 -> A1..A99, 199..297 -> B1..B99, ...
function formatShortUserId(seq) {
  if (seq < 100) {
    return String(seq).padStart(3, '0');
  }
  const offset = seq - 100;
  const letterGroup = Math.floor(offset / 99);
  const num = (offset % 99) + 1;
  return `${toLetters(letterGroup)}${num}`;
}

function isShortSequentialId(id) {
  return typeof id === 'string' && /^(0[0-9]{2}|[A-Z]+[1-9][0-9]?)$/.test(id);
}

async function getNextShortUserId() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const counterDoc = await db.collection('counters').findOneAndUpdate(
      { _id: 'user_id_seq' },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' }
    );
    const seq = counterDoc?.seq || 1;
    const candidate = formatShortUserId(seq);
    const existing = await db.collection('users').findOne(
      { userId: candidate },
      { projection: { _id: 1 } }
    );
    if (!existing) {
      return candidate;
    }
  }
  return `U${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function upsertGoogleUserAndIssueToken({
  googleSub,
  email,
  name,
  picture,
  guestUserId,
  consent,
}) {
  const cleanGuestId =
    typeof guestUserId === 'string' && guestUserId.trim().length > 0 && guestUserId.trim().length <= 64
      ? guestUserId.trim()
      : null;
  const now = new Date();

  let user = await db.collection('users').findOne({
    $or: [{ googleSub }, { email }],
  });

  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    let userId = null;
    if (isShortSequentialId(cleanGuestId)) {
      const taken = await db.collection('users').findOne(
        { userId: cleanGuestId },
        { projection: { _id: 1 } }
      );
      if (!taken) {
        userId = cleanGuestId;
      }
    }
    if (!userId) {
      userId = await getNextShortUserId();
    }

    user = {
      userId,
      googleSub,
      email,
      ...(name ? { name } : {}),
      ...(picture ? { picture } : {}),
      authProvider: 'google',
      linkedGuestIds: cleanGuestId && cleanGuestId !== userId ? [cleanGuestId] : [],
      createdAt: now,
      updatedAt: now,
    };
    await db.collection('users').insertOne(user);
  } else {
    const updateFields = {
      googleSub,
      email,
      authProvider: 'google',
      updatedAt: now,
    };
    if (name) updateFields.name = name;
    if (picture) updateFields.picture = picture;
    const updateDoc = { $set: updateFields };
    if (cleanGuestId && cleanGuestId !== user.userId) {
      updateDoc.$addToSet = { linkedGuestIds: cleanGuestId };
    }
    await db.collection('users').updateOne({ _id: user._id }, updateDoc);
  }

  if (consent) {
    await db.collection('consent_logs').insertOne({
      userId: user.userId,
      consent,
      recordedAt: now,
    });
  }

  const token = signAuthToken(user.userId, email, 'google');
  return {
    token,
    userId: user.userId,
    email,
    name: name || user.name,
    picture: picture || user.picture,
    authProvider: 'google',
    isNewUser,
  };
}

function requireAuthOwner(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const token = authHeader.slice(7).trim();
  const decoded = verifyAuthToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
  if (req.params.userId && decoded.sub !== req.params.userId) {
    return res.status(403).json({ error: 'Access denied for this User ID' });
  }
  req.auth = decoded;
  return next();
}

const client = new MongoClient(MONGODB_URI, {
  maxPoolSize: 5,
  serverSelectionTimeoutMS: 5000,
});
let db;
let dbPromise = null;
let lastDbError = null;

async function initDb() {
  if (db) return db;
  if (!dbPromise) {
    dbPromise = (async () => {
      await client.connect();
      const database = client.db(MONGODB_DB_NAME);

      await database.collection('users').createIndex({ userId: 1 }, { unique: true });
      await database.collection('users').createIndex({ email: 1 }, { unique: true });
      await database.collection('users').createIndex({ googleSub: 1 }, { unique: true, sparse: true });
      await database.collection('sadhana_states').createIndex({ userId: 1 }, { unique: true });
      await database.collection('consent_logs').createIndex({ userId: 1, recordedAt: -1 });
      await database.collection('interest_events').createIndex({ userId: 1, timestamp: -1 });
      await database
        .collection('interest_events')
        .createIndex({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 });
      await database.collection('oauth_tickets').createIndex({ ticket: 1 }, { unique: true });
      await database.collection('oauth_tickets').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

      db = database;
      lastDbError = null;
      console.log(`[Naam Jaap API] Connected to MongoDB database "${MONGODB_DB_NAME}"`);
      return database;
    })().catch((err) => {
      dbPromise = null;
      lastDbError = {
        name: err?.name || 'Error',
        ...(err?.code !== undefined ? { code: err.code } : {}),
        ...(err?.codeName ? { codeName: err.codeName } : {}),
      };
      console.error('[Naam Jaap API] MongoDB init failed:', lastDbError);
      throw err;
    });
  }
  return dbPromise;
}

async function requireDb(_req, res, next) {
  try {
    await initDb();
    return next();
  } catch {
    return res.status(503).json({ error: 'Database connection unavailable.' });
  }
}

app.use('/api/v1/users', requireDb);

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'japam-sadhana-api',
  });
});

app.get('/health', async (_req, res) => {
  try {
    await initDb();
  } catch {
    // Report dbConnected: false below without crashing health probe
  }
  res.json({
    ok: true,
    dbConnected: Boolean(db),
    googleAuthConfigured: Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET),
    ...(db ? {} : { dbError: lastDbError }),
  });
});

// Issue short sequential User ID (001..099, A1..A99, B1..) for new guests/devices
app.post('/api/v1/ids/next', authRateLimit, requireDb, async (_req, res) => {
  try {
    if (!db) {
      return res.status(503).json({ error: 'Database not ready.' });
    }
    const userId = await getNextShortUserId();
    return res.status(201).json({ userId });
  } catch {
    return res.status(500).json({ error: 'Failed to assign sequential ID.' });
  }
});

// Step 1 (Browser OAuth): Redirect mobile user cleanly to Google Sign-In
app.get('/api/v1/auth/google/start', authRateLimit, (req, res) => {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return res
      .status(503)
      .send('Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to backend/.env.');
  }

  const redirectUri = String(req.query.redirectUri || '').trim();
  if (!isAllowedAppRedirectUri(redirectUri)) {
    return res.status(400).send('Invalid app redirectUri.');
  }

  const state = signOAuthState(redirectUri);
  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleAuthUrl.searchParams.set('client_id', GOOGLE_CLIENT_ID);
  googleAuthUrl.searchParams.set('redirect_uri', GOOGLE_REDIRECT_URI);
  googleAuthUrl.searchParams.set('response_type', 'code');
  googleAuthUrl.searchParams.set('scope', 'openid email profile');
  googleAuthUrl.searchParams.set('state', state);
  googleAuthUrl.searchParams.set('prompt', 'select_account');

  return res.redirect(302, googleAuthUrl.toString());
});

// Step 2 (Browser OAuth): Receive Google auth code, verify ID token, return 60s single-use ticket
app.get('/api/v1/auth/google/callback', authRateLimit, requireDb, async (req, res) => {
  const stateData = verifyOAuthState(String(req.query.state || ''));
  if (!stateData) {
    return res.status(400).send('Invalid or expired sign-in state. Please try again from the app.');
  }

  if (req.query.error) {
    return res.redirect(
      302,
      appendQueryParams(stateData.redirectUri, {
        error: String(req.query.error),
      })
    );
  }

  const code = String(req.query.code || '').trim();
  if (!code) {
    return res.redirect(
      302,
      appendQueryParams(stateData.redirectUri, { error: 'missing_code' })
    );
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!tokenRes.ok) {
      return res.redirect(
        302,
        appendQueryParams(stateData.redirectUri, { error: 'token_exchange_failed' })
      );
    }

    const tokenJson = await tokenRes.json();
    const verified = await verifyGoogleIdToken(tokenJson.id_token);
    if (!verified) {
      return res.redirect(
        302,
        appendQueryParams(stateData.redirectUri, { error: 'unverified_google_account' })
      );
    }

    if ((!verified.name || !verified.picture) && tokenJson.access_token) {
      try {
        const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        });
        if (userInfoRes.ok) {
          const userInfo = await userInfoRes.json();
          const infoName =
            (userInfo.name && String(userInfo.name).trim()) ||
            [userInfo.given_name, userInfo.family_name].filter(Boolean).join(' ').trim();
          if (!verified.name && infoName) verified.name = infoName;
          if (!verified.picture && userInfo.picture) {
            verified.picture = String(userInfo.picture);
          }
        }
      } catch {
        // Optional profile fallback
      }
    }

    const ticket = crypto.randomBytes(24).toString('hex');
    await db.collection('oauth_tickets').insertOne({
      ticket,
      googleSub: verified.googleSub,
      email: verified.email,
      ...(verified.name ? { name: verified.name } : {}),
      ...(verified.picture ? { picture: verified.picture } : {}),
      expiresAt: new Date(Date.now() + 60 * 1000), // 60-second single-use ticket
    });

    return res.redirect(
      302,
      appendQueryParams(stateData.redirectUri, { ticket })
    );
  } catch {
    return res.redirect(
      302,
      appendQueryParams(stateData.redirectUri, { error: 'google_callback_error' })
    );
  }
});

// Step 3 (Browser OAuth): Exchange single-use ticket for Japam Bearer token + link Guest ID
app.post('/api/v1/auth/google/exchange', authRateLimit, requireDb, async (req, res) => {
  try {
    const ticket = String(req.body?.ticket || '').trim();
    if (!ticket) {
      return res.status(401).json({ error: 'Google sign-in ticket expired. Please try again.' });
    }

    const entry = await db.collection('oauth_tickets').findOneAndDelete({ ticket });
    if (!entry || !entry.expiresAt || Date.now() > new Date(entry.expiresAt).getTime()) {
      return res.status(401).json({ error: 'Google sign-in ticket expired. Please try again.' });
    }

    const result = await upsertGoogleUserAndIssueToken({
      googleSub: entry.googleSub,
      email: entry.email,
      name: entry.name,
      picture: entry.picture,
      guestUserId: req.body?.guestUserId,
      consent: req.body?.consent,
    });

    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'Failed to complete Google sign-in.' });
  }
});

// Direct Google ID Token Sign-In (for future native Google One-Tap / Credential Manager builds)
app.post('/api/v1/auth/google', authRateLimit, requireDb, async (req, res) => {
  try {
    if (!GOOGLE_CLIENT_ID) {
      return res.status(503).json({ error: 'Google Sign-In is not configured on the server.' });
    }

    const idToken = String(req.body?.idToken || '').trim();
    const verified = await verifyGoogleIdToken(idToken);
    if (!verified) {
      return res.status(401).json({ error: 'Invalid or unverified Google ID token.' });
    }

    const result = await upsertGoogleUserAndIssueToken({
      googleSub: verified.googleSub,
      email: verified.email,
      name: verified.name,
      picture: verified.picture,
      guestUserId: req.body?.guestUserId,
      consent: req.body?.consent,
    });

    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'Google sign-in failed. Please try again.' });
  }
});

// Retrieve User Profile (Authenticated Owner Only)
app.get('/api/v1/users/:userId/profile', requireAuthOwner, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await db.collection('users').findOne(
      { userId },
      { projection: { _id: 0, userId: 1, email: 1, name: 1, picture: 1 } }
    );

    if (!user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    return res.json(user);
  } catch {
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
});

// Save / Sync Japa Snapshot (Authenticated Owner Only)
app.put('/api/v1/users/:userId/sadhana', requireAuthOwner, async (req, res) => {
  try {
    const { userId } = req.params;
    const payload = req.body;

    if (!payload?.consent?.cloudSyncConsent) {
      return res.status(403).json({ error: 'Cloud sync consent is required.' });
    }

    const doc = {
      userId,
      updatedAt: payload.updatedAt || new Date().toISOString(),
      stats: payload.stats,
      mantras: payload.mantras,
      preferences: payload.preferences,
      activeSession: payload.activeSession,
      consent: payload.consent,
      serverUpdatedAt: new Date(),
    };

    await db.collection('sadhana_states').updateOne(
      { userId },
      { $set: doc },
      { upsert: true }
    );

    return res.json({ ok: true, userId, syncedAt: new Date().toISOString() });
  } catch {
    return res.status(500).json({ error: 'Failed to save sadhana snapshot.' });
  }
});

// Retrieve Japa Snapshot (Authenticated Owner Only)
app.get('/api/v1/users/:userId/sadhana', requireAuthOwner, async (req, res) => {
  try {
    const { userId } = req.params;
    const doc = await db.collection('sadhana_states').findOne(
      { userId },
      { projection: { _id: 0, serverUpdatedAt: 0 } }
    );

    if (!doc) {
      return res.status(404).json({ error: 'No cloud sadhana backup found yet.' });
    }

    return res.json(doc);
  } catch {
    return res.status(500).json({ error: 'Failed to retrieve sadhana snapshot.' });
  }
});

// Update Privacy & Store Interest Consent (Authenticated Owner Only)
app.put('/api/v1/users/:userId/consent', requireAuthOwner, async (req, res) => {
  try {
    const { userId } = req.params;
    const consent = req.body?.consent;
    if (!consent) {
      return res.status(400).json({ error: 'Missing consent payload.' });
    }

    const recordedAt = new Date();
    await db.collection('consent_logs').insertOne({
      userId,
      consent,
      recordedAt,
    });

    await db.collection('sadhana_states').updateOne(
      { userId },
      { $set: { consent, serverUpdatedAt: recordedAt } },
      { upsert: true }
    );

    return res.json({ ok: true, recordedAt: recordedAt.toISOString() });
  } catch {
    return res.status(500).json({ error: 'Failed to save consent.' });
  }
});

// Record Future Store Interest Signal (Authenticated Owner + Explicit Opt-In Only)
app.post('/api/v1/users/:userId/interests', requireAuthOwner, async (req, res) => {
  try {
    const { userId } = req.params;
    const state = await db.collection('sadhana_states').findOne({ userId });

    if (!state?.consent?.personalizationInterestConsent) {
      return res.status(403).json({
        error: 'User has not opted in to Store personalization interest tracking.',
      });
    }

    const { productId, category, action, timestamp } = req.body || {};
    if (!productId || !category || !action) {
      return res.status(400).json({ error: 'Missing productId, category, or action.' });
    }

    await db.collection('interest_events').insertOne({
      userId,
      productId: String(productId),
      category: String(category),
      action: String(action),
      timestamp: timestamp || new Date().toISOString(),
      createdAt: new Date(),
    });

    return res.status(201).json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Failed to record interest signal.' });
  }
});

// Delete Account & All Cloud Data (Authenticated Owner Only — Required for Play Store Data Safety)
app.delete('/api/v1/users/:userId', requireAuthOwner, async (req, res) => {
  try {
    const { userId } = req.params;

    await Promise.all([
      db.collection('users').deleteOne({ userId }),
      db.collection('sadhana_states').deleteOne({ userId }),
      db.collection('consent_logs').deleteMany({ userId }),
      db.collection('interest_events').deleteMany({ userId }),
    ]);

    return res.json({
      ok: true,
      deletedUserId: userId,
      deletedAt: new Date().toISOString(),
    });
  } catch {
    return res.status(500).json({ error: 'Failed to delete cloud account data.' });
  }
});

if (require.main === module && !process.env.VERCEL) {
  initDb()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`[Naam Jaap API] Listening securely on port ${PORT}`);
      });
    })
    .catch(() => {
      console.error('[Naam Jaap API] Failed to connect to MongoDB. Verify MONGODB_URI in backend/.env');
      process.exit(1);
    });
}

module.exports = app;
