import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  BUILT_IN_MANTRAS,
  INITIAL_PREFERENCES,
  INITIAL_STATS,
} from '../constants/initialData';
import {
  USE_DEV_SAMPLE_DATA,
  DEV_SAMPLE_MANTRAS,
  DEV_SAMPLE_STATS,
} from '../constants/devSampleData';
import { audioService } from '../services/audioService';
import { setCrashUser } from '../services/crashReportingService';
import { hapticService } from '../services/hapticService';
import { notificationService } from '../services/notificationService';
import { syncService } from '../services/syncService';
import { changeAppLanguage } from '../i18n';
import {
  ActiveSessionState,
  ConsentPreferences,
  DayChantRecord,
  Mantra,
  MAX_CUSTOM_MANTRAS,
  SyncStatus,
  UserPreferences,
  UserSadhanaStats,
} from '../types';

const STORAGE_KEYS = {
  MANTRAS: '@japam_mantras_v1',
  ACTIVE_MANTRA_ID: '@japam_active_mantra_id_v1',
  SESSION: '@japam_session_v1',
  PREFERENCES: '@japam_preferences_v1',
  STATS: '@japam_stats_v1',
  LAUNCHED_BEFORE: '@japam_launched_before_v1',
  HAS_ONBOARDED: '@japam_has_onboarded_v1',
};

function isCustomMantraItem(m: Mantra): boolean {
  return Boolean(m.isCustom || m.id.startsWith('custom-'));
}

function mergeBuiltInMantras(stored: Mantra[]): Mantra[] {
  const byId = new Map<string, Mantra>();
  stored.forEach((m) => {
    byId.set(m.id, {
      ...m,
      isCustom: isCustomMantraItem(m),
    });
  });

  // Ensure all built-in popular mantras exist without overwriting user counts/edits
  const result: Mantra[] = stored.map((m) => ({
    ...m,
    isCustom: isCustomMantraItem(m),
  }));

  BUILT_IN_MANTRAS.forEach((builtIn) => {
    if (!byId.has(builtIn.id)) {
      result.push({ ...builtIn, isCustom: false });
    }
  });

  return result;
}

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayWeekdayIndex(date = new Date()): number {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

function getWeekStartDateKey(date = new Date()): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - getTodayWeekdayIndex(date));
  return getLocalDateKey(monday);
}

function isYesterdayKey(prevDateKey: string | undefined, todayKey: string): boolean {
  if (!prevDateKey) return false;
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const yesterday = new Date(ty, tm - 1, td - 1);
  return getLocalDateKey(yesterday) === prevDateKey;
}

function withPeakMarked(records: DayChantRecord[]): DayChantRecord[] {
  let maxCount = 0;
  let maxIdx = -1;
  records.forEach((r, idx) => {
    if (r.count > maxCount) {
      maxCount = r.count;
      maxIdx = idx;
    }
  });
  return records.map((r, idx) => ({
    ...r,
    isPeak: maxCount > 0 && idx === maxIdx,
  }));
}

function reconcileStatsForDate(
  rawStats: UserSadhanaStats,
  now = new Date()
): UserSadhanaStats {
  const todayKey = getLocalDateKey(now);
  const currentWeekStart = getWeekStartDateKey(now);

  const baseRecords =
    rawStats.weeklyRecords && rawStats.weeklyRecords.length === 7
      ? rawStats.weeklyRecords
      : INITIAL_STATS.weeklyRecords;

  const isNewWeek = Boolean(
    rawStats.weekStartDate && rawStats.weekStartDate !== currentWeekStart
  );

  const weeklyRecords = isNewWeek
    ? baseRecords.map((r) => ({ ...r, count: 0, isPeak: false }))
    : withPeakMarked(baseRecords);

  const isNewDay = Boolean(
    rawStats.lastActiveDate && rawStats.lastActiveDate !== todayKey
  );

  let currentStreakDays = rawStats.currentStreakDays;
  if (
    rawStats.lastStreakDate &&
    rawStats.lastStreakDate !== todayKey &&
    !isYesterdayKey(rawStats.lastStreakDate, todayKey)
  ) {
    currentStreakDays = 0;
  }

  return {
    ...rawStats,
    todayChants: isNewDay ? 0 : rawStats.todayChants,
    completedMalasToday: isNewDay ? 0 : rawStats.completedMalasToday,
    currentStreakDays,
    weeklyRecords,
    lastActiveDate: todayKey,
    weekStartDate: currentWeekStart,
  };
}

interface SadhanaContextType {
  // Counting State
  currentBead: number;
  currentRound: number;
  lastCompletedRound: number;
  totalRounds: number;
  malaTotal: number;
  activeMantra: Mantra;
  activeMantraId: string;
  mantras: Mantra[];
  customMantrasCount: number;
  maxCustomMantras: number;
  canAddMoreMantras: boolean;

  // App & User Preferences
  preferences: UserPreferences;
  stats: UserSadhanaStats;
  isDarkTheme: boolean;
  isEyesClosedMode: boolean;
  isMalaCompleteModalVisible: boolean;
  isAccountPromptVisible: boolean;
  isAppTourVisible: boolean;
  isInitialized: boolean;
  hasLaunchedBefore: boolean;
  hasOnboarded: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt?: string;

  // Actions
  incrementBead: () => void;
  undoBead: () => void;
  resetRound: () => void;
  selectMantra: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addMantra: (mantra: Mantra) => { success: boolean; limitReached?: boolean };
  deleteCustomMantra: (id: string) => void;
  updateMantraRounds: (mantraId: string, rounds: number) => void;
  updatePreferences: (partial: Partial<UserPreferences>) => void;
  updateConsent: (partial: Partial<ConsentPreferences>) => void;
  updateStats: (newStats: UserSadhanaStats) => void;
  updateDailyTarget: (target: number) => void;
  setSankalpaGoal: (title: string, goal: number, resetProgress?: boolean) => void;
  toggleEyesClosed: () => void;
  setAccountPromptVisible: (visible: boolean) => void;
  setAppTourVisible: (visible: boolean) => void;
  completeAppTour: () => void;
  chooseGuestMode: () => void;
  loginWithGoogle: (params?: {
    personalizationInterestConsent?: boolean;
  }) => Promise<{ success: boolean; cancelled?: boolean; message?: string }>;
  completeGoogleTicket: (ticket: string) => Promise<{ success: boolean; message?: string }>;
  signOutToGuest: () => Promise<void>;
  deleteAccountAndData: () => Promise<{ success: boolean; message?: string }>;
  dismissMalaCompleteModal: () => void;
  syncNow: () => Promise<{ status: SyncStatus; message?: string }>;
  retrieveFromCloud: () => Promise<{ success: boolean; status: SyncStatus; message?: string }>;
  completeOnboarding: () => Promise<void>;
}

const SadhanaContext = createContext<SadhanaContextType | undefined>(undefined);

export const SadhanaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasLaunchedBefore, setHasLaunchedBefore] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | undefined>(undefined);

  // Initial state uses clean zero stats unless __DEV__ opted into dev sample data
  const defaultMantras = __DEV__ && USE_DEV_SAMPLE_DATA ? DEV_SAMPLE_MANTRAS : BUILT_IN_MANTRAS;
  const defaultStats = __DEV__ && USE_DEV_SAMPLE_DATA ? DEV_SAMPLE_STATS : INITIAL_STATS;

  const [mantras, setMantras] = useState<Mantra[]>(defaultMantras);
  const [activeMantraId, setActiveMantraId] = useState<string>('om-namah-shivaya');
  const [preferences, setPreferences] = useState<UserPreferences>(INITIAL_PREFERENCES);
  const [stats, setStats] = useState<UserSadhanaStats>(() =>
    reconcileStatsForDate(defaultStats)
  );

  // Counter UI State kept in fast memory + persisted via session cache
  const [currentBead, setCurrentBead] = useState<number>(0);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [lastCompletedRound, setLastCompletedRound] = useState<number>(1);
  const [isMalaCompleteModalVisible, setIsMalaCompleteModalVisible] = useState<boolean>(false);
  const [isAccountPromptVisible, setIsAccountPromptVisible] = useState<boolean>(false);
  const [isAppTourVisible, setIsAppTourVisible] = useState<boolean>(false);

  const malaTotal = preferences.malaSize || 108;
  // Unified Dark Mode / Eyes-Closed Sanctuary state persisted via preferences.atmosphere
  const isDarkTheme = preferences.atmosphere === 'ratri';
  const isEyesClosedMode = isDarkTheme;

  // Debounce saving timer ref (1 second debounce)
  const saveDebounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ref tracking latest data for debounced & background saves
  const latestDataRef = useRef({
    mantras,
    stats,
    preferences,
    activeMantraId,
    currentBead,
    currentRound,
  });

  useEffect(() => {
    latestDataRef.current = {
      mantras,
      stats,
      preferences,
      activeMantraId,
      currentBead,
      currentRound,
    };
  }, [mantras, stats, preferences, activeMantraId, currentBead, currentRound]);

  // Active mantra resolution
  const activeMantra = useMemo(() => {
    return mantras.find((m) => m.id === activeMantraId) || mantras[0] || BUILT_IN_MANTRAS[0];
  }, [mantras, activeMantraId]);

  const totalRounds = Math.max(1, activeMantra.roundsPerSession || 5);

  const customMantrasCount = useMemo(
    () => mantras.filter(isCustomMantraItem).length,
    [mantras]
  );
  const canAddMoreMantras = customMantrasCount < MAX_CUSTOM_MANTRAS;

  const pushToCloudIfConsented = useCallback(async () => {
    const {
      mantras: m,
      stats: s,
      preferences: p,
      activeMantraId: id,
      currentBead: cb,
      currentRound: cr,
    } = latestDataRef.current;

    if (!p.userId || p.authProvider === 'guest' || !p.consent.cloudSyncConsent) {
      return { status: 'idle' as SyncStatus, message: 'Local cache mode' };
    }

    setSyncStatus('syncing');
    const result = await syncService.pushSadhanaSnapshot({
      userId: p.userId,
      updatedAt: new Date().toISOString(),
      stats: s,
      mantras: m,
      preferences: p,
      activeSession: {
        currentBead: cb,
        currentRound: cr,
        activeMantraId: id,
      },
      consent: p.consent,
    });
    setSyncStatus(result.status);
    if (result.syncedAt) {
      setLastSyncedAt(result.syncedAt);
    }
    return result;
  }, []);

  /**
   * Save all in-memory data to AsyncStorage cache immediately (used on mala completion & background)
   */
  const saveAllDataImmediately = useCallback(async () => {
    if (saveDebounceTimerRef.current) {
      clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }
    const {
      mantras: m,
      stats: s,
      preferences: p,
      activeMantraId: id,
      currentBead: cb,
      currentRound: cr,
    } = latestDataRef.current;

    const session: ActiveSessionState = {
      currentBead: cb,
      currentRound: cr,
      activeMantraId: id,
    };

    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.MANTRAS, JSON.stringify(m)),
        AsyncStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(s)),
        AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(p)),
        AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_MANTRA_ID, id),
        AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session)),
      ]);
      await syncService.markDirty();
      if (p.consent.cloudSyncConsent && p.authProvider !== 'guest') {
        pushToCloudIfConsented();
      }
    } catch {
      // ignore
    }
  }, [pushToCloudIfConsented]);

  /**
   * Schedule debounced save of counts (1 second delay)
   */
  const scheduleDebouncedSave = useCallback(() => {
    if (saveDebounceTimerRef.current) {
      clearTimeout(saveDebounceTimerRef.current);
    }
    saveDebounceTimerRef.current = setTimeout(() => {
      saveAllDataImmediately();
    }, 1000);
  }, [saveAllDataImmediately]);

  // Listen for AppState changes to save on background and reconcile date + retry pending sync on foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState: AppStateStatus) => {
      if (nextAppState.match(/inactive|background/)) {
        saveAllDataImmediately();
      } else if (nextAppState === 'active') {
        setStats((prev) => {
          const reconciled = reconcileStatsForDate(prev);
          latestDataRef.current.stats = reconciled;
          return reconciled;
        });
        const meta = await syncService.getSyncMetadata();
        if (
          meta.dirty &&
          latestDataRef.current.preferences.authProvider !== 'guest' &&
          latestDataRef.current.preferences.consent.cloudSyncConsent
        ) {
          pushToCloudIfConsented();
        }
      }
    });

    return () => {
      subscription.remove();
      if (saveDebounceTimerRef.current) {
        clearTimeout(saveDebounceTimerRef.current);
      }
    };
  }, [saveAllDataImmediately, pushToCloudIfConsented]);

  // Load persisted cache on startup
  useEffect(() => {
    async function loadStoredData() {
      try {
        const [
          userId,
          syncMeta,
          storedMantras,
          storedActiveId,
          storedSession,
          storedPrefs,
          storedStats,
          launched,
          onboarded,
        ] = await Promise.all([
          syncService.getOrCreateUserId(),
          syncService.getSyncMetadata(),
          AsyncStorage.getItem(STORAGE_KEYS.MANTRAS),
          AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_MANTRA_ID),
          AsyncStorage.getItem(STORAGE_KEYS.SESSION),
          AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES),
          AsyncStorage.getItem(STORAGE_KEYS.STATS),
          AsyncStorage.getItem(STORAGE_KEYS.LAUNCHED_BEFORE),
          AsyncStorage.getItem(STORAGE_KEYS.HAS_ONBOARDED),
        ]);

        if (syncMeta.lastSyncedAt) {
          setLastSyncedAt(syncMeta.lastSyncedAt);
        }
        if (syncMeta.dirty) {
          setSyncStatus('pending');
        }

        if (storedMantras) {
          const parsedMantras = JSON.parse(storedMantras) as Mantra[];
          if (Array.isArray(parsedMantras) && parsedMantras.length > 0) {
            setMantras(mergeBuiltInMantras(parsedMantras));
          }
        }
        if (storedActiveId) {
          setActiveMantraId(storedActiveId);
        }
        if (storedSession) {
          const parsedSession = JSON.parse(storedSession) as Partial<ActiveSessionState>;
          if (typeof parsedSession.currentBead === 'number') {
            setCurrentBead(Math.max(0, parsedSession.currentBead));
          }
          if (typeof parsedSession.currentRound === 'number') {
            setCurrentRound(Math.max(1, parsedSession.currentRound));
          }
          if (parsedSession.activeMantraId) {
            setActiveMantraId(parsedSession.activeMantraId);
          }
        }

        let effectivePrefs: UserPreferences = {
          ...INITIAL_PREFERENCES,
          userId,
        };
        if (storedPrefs) {
          const parsedPrefs = JSON.parse(storedPrefs) as Partial<UserPreferences>;
          const isGuest = !parsedPrefs.authProvider || parsedPrefs.authProvider === 'guest';
          const shouldUpgradeGuestId =
            isGuest &&
            (!parsedPrefs.userId ||
              parsedPrefs.userId.startsWith('usr_') ||
              parsedPrefs.userId.startsWith('G-'));

          // Normalize legacy chimeSound values ('tanpura' | 'shankha') to 'bell'
          const normalizedChime =
            parsedPrefs.chimeSound === 'silent' ? 'silent' : 'bell';

          effectivePrefs = {
            ...INITIAL_PREFERENCES,
            ...parsedPrefs,
            chimeSound: normalizedChime,
            userId: shouldUpgradeGuestId ? userId : parsedPrefs.userId || userId,
            consent: {
              ...INITIAL_PREFERENCES.consent,
              ...(parsedPrefs.consent || {}),
            },
          };

          if (shouldUpgradeGuestId && effectivePrefs.userId !== parsedPrefs.userId) {
            AsyncStorage.setItem(
              STORAGE_KEYS.PREFERENCES,
              JSON.stringify(effectivePrefs)
            ).catch(() => {});
          }
        }
        setPreferences(effectivePrefs);
        setCrashUser(effectivePrefs.userId);
        if (effectivePrefs.language) {
          changeAppLanguage(effectivePrefs.language);
        }

        if (storedStats) {
          const parsedStats: UserSadhanaStats = {
            ...INITIAL_STATS,
            ...JSON.parse(storedStats),
          };
          setStats(reconcileStatsForDate(parsedStats));
        } else {
          setStats(reconcileStatsForDate(defaultStats));
        }

        if (launched) {
          setHasLaunchedBefore(true);
        }
        if (onboarded === 'true') {
          setHasOnboarded(true);
        }

        // Preload sounds & sync reminder schedule
        audioService.preloadSounds();
        if (onboarded === 'true' && effectivePrefs.dailyReminderEnabled) {
          notificationService.syncDailyReminder(true, effectivePrefs.dailyReminderTime);
        }

        // Backfill Google display name / photo for already-signed-in sessions
        if (
          effectivePrefs.authProvider === 'google' &&
          effectivePrefs.userId &&
          (!effectivePrefs.authName || !effectivePrefs.authAvatarUrl)
        ) {
          syncService.fetchUserProfile(effectivePrefs.userId).then((profile) => {
            if (!profile || (!profile.name && !profile.picture)) return;
            setPreferences((prev) => {
              if (prev.authProvider !== 'google' || prev.userId !== effectivePrefs.userId) {
                return prev;
              }
              const enriched: UserPreferences = {
                ...prev,
                authName: prev.authName || profile.name,
                authAvatarUrl: prev.authAvatarUrl || profile.picture,
                authEmail: prev.authEmail || profile.email,
              };
              latestDataRef.current.preferences = enriched;
              AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(enriched)).catch(
                () => {}
              );
              return enriched;
            });
          });
        }
      } catch {
        // Fallback to initial defaults
      } finally {
        setIsInitialized(true);
      }
    }

    loadStoredData();

    return () => {
      audioService.unload();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Counting Action: increment bead
  const incrementBead = () => {
    const now = new Date();
    const todayKey = getLocalDateKey(now);
    const todayIdx = getTodayWeekdayIndex(now);
    const reconciled = reconcileStatsForDate(stats, now);

    const nextBead = currentBead + 1;
    const isMalaDone = nextBead >= malaTotal;
    const chime = preferences.chimeSound === 'silent' ? 'silent' : 'bell';

    let nextStreakDays = reconciled.currentStreakDays;
    let prevLastStreakDate = reconciled.prevLastStreakDate;
    let prevStreakDays = reconciled.prevStreakDays;

    if (reconciled.lastStreakDate !== todayKey) {
      prevLastStreakDate = reconciled.lastStreakDate;
      prevStreakDays = reconciled.currentStreakDays;
      nextStreakDays = isYesterdayKey(reconciled.lastStreakDate, todayKey)
        ? reconciled.currentStreakDays + 1
        : 1;
    }

    const updatedWeekly = withPeakMarked(
      reconciled.weeklyRecords.map((r, i) =>
        i === todayIdx ? { ...r, count: r.count + 1 } : r
      )
    );

    const newStats: UserSadhanaStats = {
      ...reconciled,
      todayChants: reconciled.todayChants + 1,
      completedMalasToday: reconciled.completedMalasToday + (isMalaDone ? 1 : 0),
      currentStreakDays: nextStreakDays,
      lifetimeChants: reconciled.lifetimeChants + 1,
      lifetimeMalas: reconciled.lifetimeMalas + (isMalaDone ? 1 : 0),
      activeSankalpaProgress:
        reconciled.activeSankalpaGoal > 0
          ? reconciled.activeSankalpaProgress + 1
          : reconciled.activeSankalpaProgress,
      weeklyRecords: updatedWeekly,
      lastActiveDate: todayKey,
      lastStreakDate: todayKey,
      prevLastStreakDate,
      prevStreakDays,
    };

    setStats(newStats);

    const updatedMantras = mantras.map((m) =>
      m.id === activeMantra.id ? { ...m, totalChanted: m.totalChanted + 1 } : m
    );
    setMantras(updatedMantras);

    latestDataRef.current.stats = newStats;
    latestDataRef.current.mantras = updatedMantras;

    if (isMalaDone) {
      hapticService.triggerMalaComplete(preferences.tactilePulseEnabled);
      audioService.playTempleBell(preferences.soundEnabled, chime);

      const completedRoundNum = currentRound;
      const nextRoundNum = completedRoundNum >= totalRounds ? 1 : completedRoundNum + 1;

      setLastCompletedRound(completedRoundNum);
      setCurrentBead(0);
      setCurrentRound(nextRoundNum);
      latestDataRef.current.currentBead = 0;
      latestDataRef.current.currentRound = nextRoundNum;
      saveAllDataImmediately();
      setIsMalaCompleteModalVisible(true);
    } else {
      setCurrentBead(nextBead);
      latestDataRef.current.currentBead = nextBead;
      hapticService.triggerBeadTap(preferences.tactilePulseEnabled);
      audioService.playBeadTap(preferences.soundEnabled, chime);
      scheduleDebouncedSave();
    }
  };

  // Undo bead
  const undoBead = () => {
    if (currentBead > 0) {
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const todayIdx = getTodayWeekdayIndex(now);
      const reconciled = reconcileStatsForDate(stats, now);

      const nextBead = currentBead - 1;
      setCurrentBead(nextBead);
      latestDataRef.current.currentBead = nextBead;
      hapticService.triggerSelection(preferences.tactilePulseEnabled);

      const nextTodayChants = Math.max(0, reconciled.todayChants - 1);
      const shouldRevertTodayStreak =
        nextTodayChants === 0 && reconciled.lastStreakDate === todayKey;

      const updatedWeekly = withPeakMarked(
        reconciled.weeklyRecords.map((r, i) =>
          i === todayIdx ? { ...r, count: Math.max(0, r.count - 1) } : r
        )
      );

      const newStats: UserSadhanaStats = {
        ...reconciled,
        todayChants: nextTodayChants,
        currentStreakDays: shouldRevertTodayStreak
          ? reconciled.prevStreakDays ?? 0
          : reconciled.currentStreakDays,
        lastStreakDate: shouldRevertTodayStreak
          ? reconciled.prevLastStreakDate
          : reconciled.lastStreakDate,
        lifetimeChants: Math.max(0, reconciled.lifetimeChants - 1),
        activeSankalpaProgress:
          reconciled.activeSankalpaGoal > 0
            ? Math.max(0, reconciled.activeSankalpaProgress - 1)
            : reconciled.activeSankalpaProgress,
        weeklyRecords: updatedWeekly,
      };
      setStats(newStats);

      const updatedMantras = mantras.map((m) =>
        m.id === activeMantra.id
          ? { ...m, totalChanted: Math.max(0, m.totalChanted - 1) }
          : m
      );
      setMantras(updatedMantras);

      latestDataRef.current.stats = newStats;
      latestDataRef.current.mantras = updatedMantras;
      scheduleDebouncedSave();
    }
  };

  // Reset current round back to bead 0
  const resetRound = () => {
    setCurrentBead(0);
    latestDataRef.current.currentBead = 0;
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
    scheduleDebouncedSave();
  };

  // Select active mantra
  const selectMantra = (id: string) => {
    setActiveMantraId(id);
    setCurrentBead(0);
    setCurrentRound(1);
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
    latestDataRef.current.activeMantraId = id;
    latestDataRef.current.currentBead = 0;
    latestDataRef.current.currentRound = 1;
    scheduleDebouncedSave();
  };

  // Toggle favorite
  const toggleFavorite = (id: string) => {
    const updated = mantras.map((m) =>
      m.id === id ? { ...m, isFavorite: !m.isFavorite } : m
    );
    setMantras(updated);
    latestDataRef.current.mantras = updated;
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
    scheduleDebouncedSave();
  };

  // Add custom mantra (max 2 custom mantras)
  const addMantra = (newMantra: Mantra): { success: boolean; limitReached?: boolean } => {
    const existing = mantras.find((m) => m.id === newMantra.id);
    if (existing) {
      selectMantra(existing.id);
      return { success: true };
    }

    const custom = isCustomMantraItem(newMantra);
    if (custom && customMantrasCount >= MAX_CUSTOM_MANTRAS) {
      return { success: false, limitReached: true };
    }

    const prepared: Mantra = {
      ...newMantra,
      isCustom: custom,
      roundsPerSession: Math.max(1, Math.round(newMantra.roundsPerSession || 5)),
    };

    const updated = [prepared, ...mantras];
    setMantras(updated);
    latestDataRef.current.mantras = updated;

    if (stats.activeSankalpaGoal <= 0 && prepared.goal > 0) {
      const nextStats: UserSadhanaStats = {
        ...stats,
        activeSankalpaTitle: prepared.title,
        activeSankalpaGoal: prepared.goal,
        activeSankalpaProgress: prepared.totalChanted,
      };
      setStats(nextStats);
      latestDataRef.current.stats = nextStats;
    }

    setActiveMantraId(prepared.id);
    setCurrentBead(0);
    setCurrentRound(1);
    latestDataRef.current.activeMantraId = prepared.id;
    latestDataRef.current.currentBead = 0;
    latestDataRef.current.currentRound = 1;
    saveAllDataImmediately();
    return { success: true };
  };

  const deleteCustomMantra = (id: string) => {
    const target = mantras.find((m) => m.id === id);
    if (!target || !isCustomMantraItem(target)) return;

    const updated = mantras.filter((m) => m.id !== id);
    const nextList = updated.length > 0 ? updated : BUILT_IN_MANTRAS;
    setMantras(nextList);
    latestDataRef.current.mantras = nextList;

    if (activeMantraId === id) {
      const fallbackId = nextList[0].id;
      setActiveMantraId(fallbackId);
      setCurrentBead(0);
      setCurrentRound(1);
      latestDataRef.current.activeMantraId = fallbackId;
      latestDataRef.current.currentBead = 0;
      latestDataRef.current.currentRound = 1;
    }
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
    saveAllDataImmediately();
  };

  const updateMantraRounds = (mantraId: string, rounds: number) => {
    const cleanRounds = Math.max(1, Math.min(1008, Math.round(rounds)));
    const updated = mantras.map((m) =>
      m.id === mantraId ? { ...m, roundsPerSession: cleanRounds } : m
    );
    setMantras(updated);
    latestDataRef.current.mantras = updated;

    if (mantraId === activeMantraId && currentRound > cleanRounds) {
      setCurrentRound(1);
      latestDataRef.current.currentRound = 1;
    }
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
    saveAllDataImmediately();
  };

  const updatePreferences = (partial: Partial<UserPreferences>) => {
    const updated: UserPreferences = {
      ...preferences,
      ...partial,
      consent: partial.consent
        ? { ...preferences.consent, ...partial.consent }
        : preferences.consent,
    };
    setPreferences(updated);
    latestDataRef.current.preferences = updated;
    if (partial.language) {
      changeAppLanguage(partial.language);
    }
    if (
      partial.dailyReminderEnabled !== undefined ||
      partial.dailyReminderTime !== undefined
    ) {
      notificationService.syncDailyReminder(
        updated.dailyReminderEnabled,
        updated.dailyReminderTime
      );
    }
    saveAllDataImmediately();
  };

  const updateConsent = (partial: Partial<ConsentPreferences>) => {
    const nextConsent: ConsentPreferences = {
      ...preferences.consent,
      ...partial,
      consentTimestamp: new Date().toISOString(),
    };
    const updated: UserPreferences = {
      ...preferences,
      consent: nextConsent,
    };
    setPreferences(updated);
    latestDataRef.current.preferences = updated;
    saveAllDataImmediately();
    if (updated.userId && updated.authProvider !== 'guest' && nextConsent.cloudSyncConsent) {
      syncService.syncConsent(updated.userId, nextConsent);
    }
  };

  const updateStats = (newStats: UserSadhanaStats) => {
    setStats(newStats);
    latestDataRef.current.stats = newStats;
    scheduleDebouncedSave();
  };

  const updateDailyTarget = (target: number) => {
    const cleanTarget = Math.max(1, target);
    const nextStats: UserSadhanaStats = {
      ...stats,
      todayTarget: cleanTarget,
    };
    setStats(nextStats);
    latestDataRef.current.stats = nextStats;
    saveAllDataImmediately();
  };

  const setSankalpaGoal = (title: string, goal: number, resetProgress = false) => {
    const cleanTitle = title.trim() || `${goal.toLocaleString()} Chants Sankalpa`;
    const nextStats: UserSadhanaStats = {
      ...stats,
      activeSankalpaTitle: cleanTitle,
      activeSankalpaGoal: Math.max(0, goal),
      activeSankalpaProgress: resetProgress ? 0 : stats.activeSankalpaProgress,
    };
    setStats(nextStats);
    latestDataRef.current.stats = nextStats;
    saveAllDataImmediately();
  };

  // Unified Dark Mode / Eyes-Closed toggle persisted via preferences.atmosphere
  const toggleEyesClosed = () => {
    updatePreferences({ atmosphere: isDarkTheme ? 'dawn' : 'ratri' });
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
  };

  const syncNow = async () => {
    if (preferences.authProvider === 'guest') {
      return {
        status: 'idle' as SyncStatus,
        message: 'Guest mode is temporary device storage. Sign in with Google to sync to MongoDB Cloud.',
      };
    }
    if (!preferences.consent.cloudSyncConsent) {
      return {
        status: 'idle' as SyncStatus,
        message: 'Enable Cloud Sync consent in Privacy settings to sync with MongoDB.',
      };
    }
    return pushToCloudIfConsented();
  };

  const chooseGuestMode = () => {
    updatePreferences({
      authProvider: 'guest',
      hasChosenAccountMode: true,
    });
    setIsAccountPromptVisible(false);
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
  };

  const applyGoogleAuthSuccess = async (
    authRes: {
      userId: string;
      email?: string;
      name?: string;
      picture?: string;
      isNewUser?: boolean;
      message?: string;
    },
    nextConsent: ConsentPreferences
  ) => {
    let nextPrefs: UserPreferences = {
      ...latestDataRef.current.preferences,
      userId: authRes.userId,
      authProvider: 'google',
      authEmail: authRes.email,
      authName: authRes.name,
      authAvatarUrl: authRes.picture,
      hasChosenAccountMode: true,
      consent: nextConsent,
    };
    let nextStats = latestDataRef.current.stats;
    let nextMantras = latestDataRef.current.mantras;

    // On returning Google user sign-in, retrieve any existing cloud history and merge cleanly with guest counts
    if (!authRes.isNewUser) {
      const pullRes = await syncService.pullSadhanaSnapshot(authRes.userId);
      if (pullRes.success && pullRes.data) {
        const merged = syncService.mergeCloudData(nextStats, nextMantras, nextPrefs, pullRes.data);
        nextStats = reconcileStatsForDate(merged.stats);
        nextMantras = mergeBuiltInMantras(merged.mantras);
        nextPrefs = {
          ...merged.preferences,
          userId: authRes.userId,
          authProvider: 'google',
          authEmail: authRes.email,
          authName: authRes.name || merged.preferences.authName,
          authAvatarUrl: authRes.picture || merged.preferences.authAvatarUrl,
          hasChosenAccountMode: true,
          hasCompletedAppTour: Boolean(
            merged.preferences.hasCompletedAppTour ||
              latestDataRef.current.preferences.hasCompletedAppTour
          ),
          consent: nextConsent,
        };
      }
    }

    setPreferences(nextPrefs);
    setCrashUser(nextPrefs.userId);
    setStats(nextStats);
    setMantras(nextMantras);
    latestDataRef.current.preferences = nextPrefs;
    latestDataRef.current.stats = nextStats;
    latestDataRef.current.mantras = nextMantras;

    await saveAllDataImmediately();
    setIsAccountPromptVisible(false);
    hapticService.triggerMalaComplete(nextPrefs.tactilePulseEnabled);
    return { success: true, message: authRes.message };
  };

  const loginWithGoogle = async (params?: {
    personalizationInterestConsent?: boolean;
  }): Promise<{ success: boolean; cancelled?: boolean; message?: string }> => {
    const guestUserId = latestDataRef.current.preferences.userId;
    const baseConsent = latestDataRef.current.preferences.consent;
    const nextConsent: ConsentPreferences = {
      ...baseConsent,
      acceptedTermsAndPrivacy: true,
      cloudSyncConsent: true,
      personalizationInterestConsent:
        params?.personalizationInterestConsent ?? baseConsent.personalizationInterestConsent,
      consentTimestamp: new Date().toISOString(),
    };

    const authRes = await syncService.authenticateWithGoogle({
      guestUserId,
      consent: nextConsent,
    });

    if (!authRes.success || !authRes.userId) {
      return {
        success: false,
        cancelled: authRes.cancelled,
        message: authRes.message,
      };
    }

    return applyGoogleAuthSuccess(
      {
        userId: authRes.userId,
        email: authRes.email,
        name: authRes.name,
        picture: authRes.picture,
        isNewUser: authRes.isNewUser,
        message: authRes.message,
      },
      nextConsent
    );
  };

  const completeGoogleTicket = async (
    ticket: string
  ): Promise<{ success: boolean; message?: string }> => {
    const guestUserId = latestDataRef.current.preferences.userId;
    const baseConsent = latestDataRef.current.preferences.consent;
    const pendingConsent = await syncService.consumePendingGoogleConsent();
    const nextConsent: ConsentPreferences = {
      ...baseConsent,
      ...(pendingConsent || {}),
      acceptedTermsAndPrivacy: true,
      cloudSyncConsent: true,
      consentTimestamp: new Date().toISOString(),
    };

    const authRes = await syncService.exchangeGoogleTicket({
      ticket,
      guestUserId,
      consent: nextConsent,
    });

    if (!authRes.success || !authRes.userId) {
      return { success: false, message: authRes.message };
    }

    return applyGoogleAuthSuccess(
      {
        userId: authRes.userId,
        email: authRes.email,
        name: authRes.name,
        picture: authRes.picture,
        isNewUser: authRes.isNewUser,
        message: authRes.message,
      },
      nextConsent
    );
  };

  const signOutToGuest = async () => {
    await syncService.clearAuthToken();
    const updated: UserPreferences = {
      ...latestDataRef.current.preferences,
      authProvider: 'guest',
      authEmail: undefined,
      authName: undefined,
      authAvatarUrl: undefined,
      consent: {
        ...latestDataRef.current.preferences.consent,
        cloudSyncConsent: false,
      },
    };
    setPreferences(updated);
    latestDataRef.current.preferences = updated;
    setSyncStatus('idle');
    await saveAllDataImmediately();
  };

  const deleteAccountAndData = async (): Promise<{
    success: boolean;
    message?: string;
  }> => {
    const curPrefs = latestDataRef.current.preferences;

    if (curPrefs.authProvider !== 'guest' && curPrefs.userId) {
      const cloudRes = await syncService.deleteCloudAccount(curPrefs.userId);
      if (!cloudRes.success) {
        return {
          success: false,
          message: cloudRes.message || 'Could not delete cloud account. Please try again.',
        };
      }
    }

    if (saveDebounceTimerRef.current) {
      clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }

    await notificationService.syncDailyReminder(false, INITIAL_PREFERENCES.dailyReminderTime);
    await syncService.clearLocalSyncKeys();
    setCrashUser(undefined);

    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.MANTRAS,
        STORAGE_KEYS.STATS,
        STORAGE_KEYS.PREFERENCES,
        STORAGE_KEYS.ACTIVE_MANTRA_ID,
        STORAGE_KEYS.SESSION,
      ]);
    } catch {
      // ignore
    }

    const freshGuestId = await syncService.getOrCreateUserId();
    const freshPrefs: UserPreferences = {
      ...INITIAL_PREFERENCES,
      userId: freshGuestId,
      hasChosenAccountMode: true,
      hasCompletedOnboarding: true,
      hasCompletedAppTour: true,
    };
    const freshStats = reconcileStatsForDate(INITIAL_STATS);
    const freshMantras = BUILT_IN_MANTRAS.map((m) => ({ ...m }));

    setMantras(freshMantras);
    setStats(freshStats);
    setPreferences(freshPrefs);
    setCurrentBead(0);
    setCurrentRound(1);
    setActiveMantraId('om-namah-shivaya');
    setSyncStatus('idle');
    setLastSyncedAt(undefined);
    changeAppLanguage(freshPrefs.language);

    latestDataRef.current = {
      mantras: freshMantras,
      stats: freshStats,
      preferences: freshPrefs,
      activeMantraId: 'om-namah-shivaya',
      currentBead: 0,
      currentRound: 1,
    };

    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(freshPrefs));
    } catch {
      // ignore
    }

    return {
      success: true,
      message: 'All cloud and local account data has been permanently deleted.',
    };
  };

  const retrieveFromCloud = async () => {
    if (preferences.authProvider === 'guest') {
      return {
        success: false,
        status: 'idle' as SyncStatus,
        message: 'Sign in with Google first to retrieve your MongoDB cloud backup.',
      };
    }
    if (!preferences.userId) {
      return { success: false, status: 'error' as SyncStatus, message: 'No User ID found.' };
    }
    setSyncStatus('syncing');
    const res = await syncService.pullSadhanaSnapshot(preferences.userId);
    setSyncStatus(res.status);
    if (!res.success || !res.data) {
      return { success: false, status: res.status, message: res.message };
    }

    const merged = syncService.mergeCloudData(stats, mantras, preferences, res.data);
    const reconciledStats = reconcileStatsForDate(merged.stats);
    const mergedMantras = mergeBuiltInMantras(merged.mantras);
    setStats(reconciledStats);
    setMantras(mergedMantras);
    setPreferences(merged.preferences);
    if (res.data.activeSession) {
      setCurrentBead(Math.max(0, res.data.activeSession.currentBead || 0));
      setCurrentRound(Math.max(1, res.data.activeSession.currentRound || 1));
      setActiveMantraId(res.data.activeSession.activeMantraId || activeMantraId);
    }

    latestDataRef.current.stats = reconciledStats;
    latestDataRef.current.mantras = mergedMantras;
    latestDataRef.current.preferences = merged.preferences;
    await saveAllDataImmediately();
    return { success: true, status: 'synced' as SyncStatus, message: res.message };
  };

  const completeOnboarding = async () => {
    setHasOnboarded(true);
    setHasLaunchedBefore(true);
    updatePreferences({ hasCompletedOnboarding: true });
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.HAS_ONBOARDED, 'true'),
        AsyncStorage.setItem(STORAGE_KEYS.LAUNCHED_BEFORE, 'true'),
      ]);
    } catch {
      // ignore
    }
  };

  const completeAppTour = () => {
    setIsAppTourVisible(false);
    updatePreferences({ hasCompletedAppTour: true });
    hapticService.triggerSelection(preferences.tactilePulseEnabled);
  };

  const value: SadhanaContextType = {
    currentBead,
    currentRound,
    lastCompletedRound,
    totalRounds,
    malaTotal,
    activeMantra,
    activeMantraId,
    mantras,
    customMantrasCount,
    maxCustomMantras: MAX_CUSTOM_MANTRAS,
    canAddMoreMantras,
    preferences,
    stats,
    isDarkTheme,
    isEyesClosedMode,
    isMalaCompleteModalVisible,
    isAccountPromptVisible,
    isAppTourVisible,
    isInitialized,
    hasLaunchedBefore,
    hasOnboarded,
    syncStatus,
    lastSyncedAt,
    incrementBead,
    undoBead,
    resetRound,
    selectMantra,
    toggleFavorite,
    addMantra,
    deleteCustomMantra,
    updateMantraRounds,
    updatePreferences,
    updateConsent,
    updateStats,
    updateDailyTarget,
    setSankalpaGoal,
    toggleEyesClosed,
    setAccountPromptVisible: setIsAccountPromptVisible,
    setAppTourVisible: setIsAppTourVisible,
    completeAppTour,
    chooseGuestMode,
    loginWithGoogle,
    completeGoogleTicket,
    signOutToGuest,
    deleteAccountAndData,
    dismissMalaCompleteModal: () => setIsMalaCompleteModalVisible(false),
    syncNow,
    retrieveFromCloud,
    completeOnboarding,
  };

  return <SadhanaContext.Provider value={value}>{children}</SadhanaContext.Provider>;
};

export const useSadhana = (): SadhanaContextType => {
  const context = useContext(SadhanaContext);
  if (!context) {
    throw new Error('useSadhana must be used within a SadhanaProvider');
  }
  return context;
};
