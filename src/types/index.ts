export type Language = 'en' | 'te' | 'hi';

export type SanctuaryAtmosphere = 'dawn' | 'ratri';

export type MalaSize = 108 | 54 | 27 | number;

export type ChimeSound = 'bell' | 'tanpura' | 'shankha' | 'silent';

export type AuthProvider = 'guest' | 'email' | 'google';

export type SyncStatus =
  | 'idle'
  | 'syncing'
  | 'synced'
  | 'pending'
  | 'offline'
  | 'unconfigured'
  | 'error';

export interface ConsentPreferences {
  acceptedTermsAndPrivacy: boolean;
  cloudSyncConsent: boolean; // Essential Japa counts/malas backup via MongoDB API
  personalizationInterestConsent: boolean; // Explicit opt-in for future Store recommendations
  consentTimestamp?: string;
  policyVersion: string;
}

export interface Mantra {
  id: string;
  title: string;
  transliteration: string;
  scriptText: {
    en: string;
    hi: string;
    te: string;
  };
  category: 'daily' | 'vedic' | 'healing' | 'bhakti' | 'sankalpa' | 'traditional';
  tagLabel: string;
  totalChanted: number;
  goal: number;
  roundsPerSession: number;
  isFavorite: boolean;
  isActiveDaily?: boolean;
  isCustom?: boolean;
  meaning?: string;
}

export interface DayChantRecord {
  day: string; // 'M' | 'T' | 'W' | 'T' | 'F' | 'S' | 'S'
  dayName: string;
  count: number;
  isPeak?: boolean;
}

export interface UserPreferences {
  userId: string;
  authProvider: AuthProvider;
  authEmail?: string;
  authName?: string;
  authAvatarUrl?: string;
  hasChosenAccountMode?: boolean;
  language: Language;
  atmosphere: SanctuaryAtmosphere;
  malaSize: MalaSize;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  soundEnabled: boolean;
  chimeSound?: ChimeSound;
  tactilePulseEnabled: boolean;
  hasCompletedOnboarding: boolean;
  hasCompletedAppTour?: boolean;
  isPremium: boolean; // Free vs Japam Divine Premium
  lastExportedAt?: string;
  consent: ConsentPreferences;
}

export interface AuthResponse {
  success: boolean;
  userId?: string;
  email?: string;
  name?: string;
  picture?: string;
  authProvider?: AuthProvider;
  isNewUser?: boolean;
  message?: string;
}

export interface UserSadhanaStats {
  todayChants: number;
  todayTarget: number;
  completedMalasToday: number;
  currentStreakDays: number;
  lifetimeChants: number;
  lifetimeMalas: number;
  activeSankalpaTitle: string;
  activeSankalpaProgress: number;
  activeSankalpaGoal: number;
  weeklyRecords: DayChantRecord[];
  lastActiveDate?: string; // YYYY-MM-DD (local date)
  lastStreakDate?: string; // YYYY-MM-DD (last day with >= 1 chant)
  prevLastStreakDate?: string; // YYYY-MM-DD before today's first chant (for accurate undo)
  prevStreakDays?: number; // Streak before today's first chant (for accurate undo)
  weekStartDate?: string; // YYYY-MM-DD (Monday of the current weeklyRecords)
}

export interface ActiveSessionState {
  currentBead: number;
  currentRound: number;
  activeMantraId: string;
}

export interface ExportArchiveData {
  app: string;
  exportDate: string;
  version: string;
  userId?: string;
  stats: UserSadhanaStats;
  mantras: Mantra[];
  preferences: UserPreferences;
  activeSession?: ActiveSessionState;
}

export interface JapaSyncPayload {
  userId: string;
  updatedAt: string;
  stats: UserSadhanaStats;
  mantras: Mantra[];
  preferences: UserPreferences;
  activeSession: ActiveSessionState;
  consent: ConsentPreferences;
}

export interface InterestEventPayload {
  userId: string;
  productId: string;
  category: string;
  action: 'view' | 'click' | 'wishlist';
  timestamp: string;
}

export interface SyncMetadata {
  dirty: boolean;
  lastSyncedAt?: string;
  lastError?: string;
}

export const MAX_CUSTOM_MANTRAS = 2;

export const TIER_LIMITS = {
  FREE: {
    MAX_MANTRAS: 8,
    MAX_CUSTOM_MANTRAS: 2,
    MAX_ACTIVE_GOALS: 1,
    CAN_EXPORT: true,
    CAN_CUSTOM_THEMES: true,
  },
  PREMIUM: {
    MAX_MANTRAS: Infinity,
    MAX_CUSTOM_MANTRAS: 2,
    MAX_ACTIVE_GOALS: Infinity,
    CAN_EXPORT: true,
    CAN_CUSTOM_THEMES: true,
  },
} as const;
