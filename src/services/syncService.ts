import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import {
  AuthResponse,
  ConsentPreferences,
  InterestEventPayload,
  JapaSyncPayload,
  Mantra,
  SyncMetadata,
  SyncStatus,
  UserPreferences,
  UserSadhanaStats,
} from '../types';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch {
  // Handled by /auth/callback fallback if window.opener is unavailable
}

const SYNC_KEYS = {
  USER_ID: '@japam_user_id_v1',
  SYNC_META: '@japam_sync_meta_v1',
  SECURE_AUTH_TOKEN: 'japam_auth_token_v1', // SecureStore allows [a-zA-Z0-9._-] only
  PENDING_CONSENT: '@japam_pending_google_consent_v1',
};

function generateShortOfflineGuestId(legacyUuid?: string): string {
  if (legacyUuid && legacyUuid.startsWith('usr_') && legacyUuid.length >= 8) {
    return `G-${legacyUuid.slice(4, 8).toUpperCase()}`;
  }
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `G-${code}`;
}

function isShortSequentialId(id: string): boolean {
  return /^(0[0-9]{2}|[A-Z]+[1-9][0-9]?)$/.test(id);
}

export function getApiBaseUrl(): string {
  const configured = (process.env.EXPO_PUBLIC_API_URL || '').trim();
  const fallback = __DEV__ ? 'http://localhost:3000' : '';
  return (configured || fallback).replace(/\/+$/, '');
}

class SyncService {
  async requestNextSequentialId(): Promise<string | null> {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) return null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const response = await fetch(`${baseUrl}/api/v1/ids/next`, {
        method: 'POST',
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!response.ok) return null;
      const json = (await response.json().catch(() => ({}))) as { userId?: string };
      if (json.userId && isShortSequentialId(json.userId)) {
        return json.userId;
      }
      return null;
    } catch {
      return null;
    }
  }

  async getOrCreateUserId(): Promise<string> {
    try {
      const [existing, token] = await Promise.all([
        AsyncStorage.getItem(SYNC_KEYS.USER_ID),
        this.getAuthToken(),
      ]);

      const trimmed = existing ? existing.trim() : '';
      if (trimmed && (isShortSequentialId(trimmed) || Boolean(token))) {
        return trimmed;
      }

      // Request clean sequential ID (001..099, A1..A99, ...) from backend when reachable
      const sequential = await this.requestNextSequentialId();
      if (sequential) {
        await AsyncStorage.setItem(SYNC_KEYS.USER_ID, sequential);
        return sequential;
      }

      if (trimmed && trimmed.startsWith('G-') && trimmed.length <= 10) {
        return trimmed;
      }

      const shortOffline = generateShortOfflineGuestId(trimmed);
      await AsyncStorage.setItem(SYNC_KEYS.USER_ID, shortOffline);
      return shortOffline;
    } catch {
      return generateShortOfflineGuestId();
    }
  }

  async setActiveUserId(userId: string): Promise<void> {
    try {
      if (userId && userId.trim().length > 0) {
        await AsyncStorage.setItem(SYNC_KEYS.USER_ID, userId.trim());
      }
    } catch {
      // ignore
    }
  }

  async saveAuthToken(token: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        await AsyncStorage.setItem(SYNC_KEYS.SECURE_AUTH_TOKEN, token);
      } else {
        await SecureStore.setItemAsync(SYNC_KEYS.SECURE_AUTH_TOKEN, token);
      }
    } catch {
      // ignore
    }
  }

  async getAuthToken(): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        return await AsyncStorage.getItem(SYNC_KEYS.SECURE_AUTH_TOKEN);
      }
      return await SecureStore.getItemAsync(SYNC_KEYS.SECURE_AUTH_TOKEN);
    } catch {
      return null;
    }
  }

  async clearAuthToken(): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        await AsyncStorage.removeItem(SYNC_KEYS.SECURE_AUTH_TOKEN);
      } else {
        await SecureStore.deleteItemAsync(SYNC_KEYS.SECURE_AUTH_TOKEN);
      }
    } catch {
      // ignore
    }
  }

  async getSyncMetadata(): Promise<SyncMetadata> {
    try {
      const raw = await AsyncStorage.getItem(SYNC_KEYS.SYNC_META);
      if (raw) {
        return JSON.parse(raw) as SyncMetadata;
      }
    } catch {
      // ignore
    }
    return { dirty: false };
  }

  async markDirty(): Promise<SyncMetadata> {
    const current = await this.getSyncMetadata();
    const next: SyncMetadata = { ...current, dirty: true };
    try {
      await AsyncStorage.setItem(SYNC_KEYS.SYNC_META, JSON.stringify(next));
    } catch {
      // ignore
    }
    return next;
  }

  async markSynced(): Promise<SyncMetadata> {
    const next: SyncMetadata = {
      dirty: false,
      lastSyncedAt: new Date().toISOString(),
    };
    try {
      await AsyncStorage.setItem(SYNC_KEYS.SYNC_META, JSON.stringify(next));
    } catch {
      // ignore
    }
    return next;
  }

  async exchangeGoogleTicket(params: {
    ticket: string;
    guestUserId?: string;
    consent?: ConsentPreferences;
  }): Promise<AuthResponse> {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return {
        success: false,
        message:
          'Cloud API URL is not configured yet. Start backend/server.js and set EXPO_PUBLIC_API_URL in .env.',
      };
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${baseUrl}/api/v1/auth/google/exchange`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket: params.ticket,
          guestUserId: params.guestUserId,
          consent: params.consent,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      const json = (await response.json().catch(() => ({}))) as {
        token?: string;
        userId?: string;
        email?: string;
        name?: string;
        picture?: string;
        authProvider?: 'google';
        isNewUser?: boolean;
        error?: string;
      };

      if (!response.ok || !json.token || !json.userId) {
        return {
          success: false,
          message: json.error || `Google Sign-In failed (HTTP ${response.status}).`,
        };
      }

      await this.saveAuthToken(json.token);
      await this.setActiveUserId(json.userId);

      return {
        success: true,
        userId: json.userId,
        email: json.email,
        name: json.name,
        picture: json.picture,
        authProvider: json.authProvider || 'google',
        isNewUser: json.isNewUser,
        message: 'Signed in with Google! Your Japa data is now recording to MongoDB.',
      };
    } catch {
      return {
        success: false,
        message:
          'Could not reach server for Google Sign-In. Check your internet connection or API URL.',
      };
    }
  }

  async consumePendingGoogleConsent(): Promise<ConsentPreferences | null> {
    try {
      const raw = await AsyncStorage.getItem(SYNC_KEYS.PENDING_CONSENT);
      if (!raw) return null;
      await AsyncStorage.removeItem(SYNC_KEYS.PENDING_CONSENT);
      return JSON.parse(raw) as ConsentPreferences;
    } catch {
      return null;
    }
  }

  /**
   * Google-only Sign-In brokered by our backend so GOOGLE_CLIENT_SECRET never touches the app
   * and works cleanly across Expo Go, EAS Dev/Prod APKs, and Web.
   */
  async authenticateWithGoogle(params: {
    guestUserId?: string;
    consent?: ConsentPreferences;
  }): Promise<AuthResponse & { cancelled?: boolean }> {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return {
        success: false,
        message:
          'Cloud API URL is not configured yet. Start backend/server.js and set EXPO_PUBLIC_API_URL in .env.',
      };
    }

    // On Web, use same-tab redirect to /auth/callback instead of a popup window.
    // Google's Cross-Origin-Opener-Policy (COOP) blocks popup window.closed & window.opener polling.
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        if (params.consent) {
          await AsyncStorage.setItem(SYNC_KEYS.PENDING_CONSENT, JSON.stringify(params.consent));
        }
        const returnUrl = `${window.location.origin}/auth/callback`;
        const startUrl = `${baseUrl}/api/v1/auth/google/start?redirectUri=${encodeURIComponent(
          returnUrl
        )}`;
        window.location.assign(startUrl);
        return {
          success: false,
          cancelled: true,
          message: 'Redirecting to Google Sign-In...',
        };
      } catch {
        return {
          success: false,
          message: 'Could not redirect to Google Sign-In.',
        };
      }
    }

    try {
      const returnUrl = Linking.createURL('auth/callback');
      const startUrl = `${baseUrl}/api/v1/auth/google/start?redirectUri=${encodeURIComponent(
        returnUrl
      )}`;

      const browserResult = await WebBrowser.openAuthSessionAsync(startUrl, returnUrl);
      if (browserResult.type === 'cancel' || browserResult.type === 'dismiss') {
        return {
          success: false,
          cancelled: true,
          message: 'Google Sign-In was cancelled.',
        };
      }

      if (browserResult.type !== 'success' || !browserResult.url) {
        return {
          success: false,
          message: 'Google Sign-In did not complete. Please try again.',
        };
      }

      const parsed = Linking.parse(browserResult.url);
      const oauthError =
        typeof parsed.queryParams?.error === 'string' ? parsed.queryParams.error : undefined;
      if (oauthError) {
        return {
          success: false,
          message:
            oauthError === 'access_denied'
              ? 'Google Sign-In was declined.'
              : `Google Sign-In failed (${oauthError}).`,
        };
      }

      const ticket =
        typeof parsed.queryParams?.ticket === 'string' ? parsed.queryParams.ticket : undefined;
      if (!ticket) {
        return {
          success: false,
          message: 'Missing Google sign-in verification ticket. Please try again.',
        };
      }

      return this.exchangeGoogleTicket({
        ticket,
        guestUserId: params.guestUserId,
        consent: params.consent,
      });
    } catch {
      return {
        success: false,
        message:
          'Could not reach server for Google Sign-In. Check your internet connection or API URL.',
      };
    }
  }

  async pushSadhanaSnapshot(payload: JapaSyncPayload): Promise<{
    status: SyncStatus;
    syncedAt?: string;
    message?: string;
  }> {
    if (!payload.consent.cloudSyncConsent) {
      return { status: 'idle', message: 'Local cache mode (Guest or Cloud Sync off)' };
    }

    const token = await this.getAuthToken();
    if (!token) {
      return {
        status: 'idle',
        message: 'Guest mode active — sign in with Google to store Japa data in MongoDB.',
      };
    }

    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      await this.markDirty();
      return {
        status: 'unconfigured',
        message: 'Saved in local cache. Set EXPO_PUBLIC_API_URL to sync with MongoDB.',
      };
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(
        `${baseUrl}/api/v1/users/${encodeURIComponent(payload.userId)}/sadhana`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (!response.ok) {
        await this.markDirty();
        return {
          status: 'error',
          message:
            response.status === 401
              ? 'Session expired. Please sign in with Google again to sync.'
              : `Sync failed (HTTP ${response.status}). Cached locally.`,
        };
      }

      const meta = await this.markSynced();
      return {
        status: 'synced',
        syncedAt: meta.lastSyncedAt,
        message: 'Synced to MongoDB cloud',
      };
    } catch {
      await this.markDirty();
      return {
        status: 'offline',
        message: 'Offline — counts cached locally and queued for sync.',
      };
    }
  }

  async pullSadhanaSnapshot(userId: string): Promise<{
    success: boolean;
    status: SyncStatus;
    data?: JapaSyncPayload;
    message?: string;
  }> {
    const token = await this.getAuthToken();
    if (!token) {
      return {
        success: false,
        status: 'idle',
        message: 'Please sign in with Google first to retrieve your MongoDB cloud backup.',
      };
    }

    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return {
        success: false,
        status: 'unconfigured',
        message: 'Set EXPO_PUBLIC_API_URL to retrieve data from MongoDB.',
      };
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(
        `${baseUrl}/api/v1/users/${encodeURIComponent(userId)}/sadhana`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (response.status === 404) {
        return {
          success: false,
          status: 'idle',
          message: 'No previous cloud backup found yet for this account.',
        };
      }

      if (!response.ok) {
        return {
          success: false,
          status: 'error',
          message:
            response.status === 401
              ? 'Session expired. Please sign in with Google again.'
              : `Could not retrieve cloud backup (HTTP ${response.status}).`,
        };
      }

      const data = (await response.json()) as JapaSyncPayload;
      await this.markSynced();
      return {
        success: true,
        status: 'synced',
        data,
        message: 'Japa data retrieved from cloud.',
      };
    } catch {
      return {
        success: false,
        status: 'offline',
        message: 'Unable to reach server. Using cached device data.',
      };
    }
  }

  async fetchUserProfile(userId: string): Promise<{
    userId?: string;
    email?: string;
    name?: string;
    picture?: string;
  } | null> {
    const token = await this.getAuthToken();
    const baseUrl = getApiBaseUrl();
    if (!token || !baseUrl || !userId) return null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(
        `${baseUrl}/api/v1/users/${encodeURIComponent(userId)}/profile`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        }
      );
      clearTimeout(timeout);
      if (!response.ok) return null;
      return (await response.json()) as {
        userId?: string;
        email?: string;
        name?: string;
        picture?: string;
      };
    } catch {
      return null;
    }
  }

  async syncConsent(userId: string, consent: ConsentPreferences): Promise<boolean> {
    const baseUrl = getApiBaseUrl();
    const token = await this.getAuthToken();
    if (!baseUrl || !token || !consent.cloudSyncConsent) return false;

    try {
      const response = await fetch(
        `${baseUrl}/api/v1/users/${encodeURIComponent(userId)}/consent`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ consent }),
        }
      );
      return response.ok;
    } catch {
      return false;
    }
  }

  async deleteCloudAccount(userId: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    const token = await this.getAuthToken();
    const baseUrl = getApiBaseUrl();

    if (!token || !baseUrl || !userId) {
      return {
        success: false,
        message: 'Could not verify your active session to delete cloud data. Please sign in and retry.',
      };
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(
        `${baseUrl}/api/v1/users/${encodeURIComponent(userId)}`,
        {
          method: 'DELETE',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (response.status === 404) {
        return { success: true };
      }

      if (!response.ok) {
        return {
          success: false,
          message:
            response.status === 401
              ? 'Session expired. Please sign in with Google again before deleting cloud data.'
              : `Could not delete cloud data (HTTP ${response.status}). Please try again.`,
        };
      }

      return { success: true };
    } catch {
      return {
        success: false,
        message: 'No internet connection or server unreachable. Connect to delete your cloud backup.',
      };
    }
  }

  async clearLocalSyncKeys(): Promise<void> {
    await this.clearAuthToken();
    try {
      await Promise.all([
        AsyncStorage.removeItem(SYNC_KEYS.USER_ID),
        AsyncStorage.removeItem(SYNC_KEYS.SYNC_META),
        AsyncStorage.removeItem(SYNC_KEYS.PENDING_CONSENT),
      ]);
    } catch {
      // ignore
    }
  }

  /**
   * Future-ready Store interest signal hook.
   * Strictly gated on explicit user consent (personalizationInterestConsent) + verified Bearer token.
   */
  async recordInterestSignal(
    userId: string,
    consent: ConsentPreferences,
    event: Omit<InterestEventPayload, 'userId' | 'timestamp'>
  ): Promise<boolean> {
    if (!consent.personalizationInterestConsent) {
      return false;
    }

    const baseUrl = getApiBaseUrl();
    const token = await this.getAuthToken();
    if (!baseUrl || !token) return false;

    try {
      const payload: InterestEventPayload = {
        userId,
        ...event,
        timestamp: new Date().toISOString(),
      };
      const response = await fetch(
        `${baseUrl}/api/v1/users/${encodeURIComponent(userId)}/interests`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Non-destructive merge when restoring from cloud: keeps higher monotonic counts
   * and combines custom mantras by id.
   */
  mergeCloudData(
    localStats: UserSadhanaStats,
    localMantras: Mantra[],
    localPrefs: UserPreferences,
    remote: JapaSyncPayload
  ): {
    stats: UserSadhanaStats;
    mantras: Mantra[];
    preferences: UserPreferences;
  } {
    const mergedStats: UserSadhanaStats = {
      ...localStats,
      ...remote.stats,
      lifetimeChants: Math.max(localStats.lifetimeChants, remote.stats.lifetimeChants || 0),
      lifetimeMalas: Math.max(localStats.lifetimeMalas, remote.stats.lifetimeMalas || 0),
      currentStreakDays: Math.max(
        localStats.currentStreakDays,
        remote.stats.currentStreakDays || 0
      ),
      activeSankalpaProgress: Math.max(
        localStats.activeSankalpaProgress,
        remote.stats.activeSankalpaProgress || 0
      ),
    };

    const mantraMap = new Map<string, Mantra>();
    for (const m of remote.mantras || []) {
      mantraMap.set(m.id, m);
    }
    for (const localM of localMantras) {
      const existing = mantraMap.get(localM.id);
      if (existing) {
        mantraMap.set(localM.id, {
          ...existing,
          totalChanted: Math.max(existing.totalChanted, localM.totalChanted),
          isFavorite: existing.isFavorite || localM.isFavorite,
        });
      } else {
        mantraMap.set(localM.id, localM);
      }
    }

    return {
      stats: mergedStats,
      mantras: Array.from(mantraMap.values()),
      preferences: {
        ...localPrefs,
        ...remote.preferences,
        userId: localPrefs.userId || remote.userId,
        authProvider: localPrefs.authProvider,
        authEmail: localPrefs.authEmail || remote.preferences.authEmail,
        authName: localPrefs.authName || remote.preferences.authName,
        authAvatarUrl: localPrefs.authAvatarUrl || remote.preferences.authAvatarUrl,
      },
    };
  }
}

export const syncService = new SyncService();
