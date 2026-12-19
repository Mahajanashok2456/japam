import {
  AndroidImportance,
  AndroidNotificationPriority,
  IosAuthorizationStatus,
  SchedulableTriggerInputTypes,
  cancelAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

export const SADHANA_CHANNEL_ID = 'sadhana-reminders-v2';

if (Platform.OS !== 'web') {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export function parseTime12h(timeStr: string): { hour: number; minute: number } {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) {
    return { hour: 4, minute: 30 };
  }

  let hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hour < 12) {
    hour += 12;
  } else if (period === 'AM' && hour === 12) {
    hour = 0;
  }

  return {
    hour: Math.min(23, Math.max(0, hour)),
    minute: Math.min(59, Math.max(0, minute)),
  };
}

class NotificationService {
  private syncQueue: Promise<unknown> = Promise.resolve();

  async ensurePermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;

    try {
      if (Platform.OS === 'android') {
        await setNotificationChannelAsync(SADHANA_CHANNEL_ID, {
          name: 'Daily Sadhana Reminders',
          importance: AndroidImportance.HIGH,
          vibrationPattern: [0, 220, 150, 220],
          lightColor: '#E8751A',
          sound: 'default',
          enableVibrate: true,
          showBadge: false,
        });
      }

      const current = await getPermissionsAsync();
      let isGranted =
        current.status === 'granted' ||
        current.ios?.status === IosAuthorizationStatus.AUTHORIZED ||
        current.ios?.status === IosAuthorizationStatus.PROVISIONAL;

      if (!isGranted) {
        const requested = await requestPermissionsAsync();
        isGranted =
          requested.status === 'granted' ||
          requested.ios?.status === IosAuthorizationStatus.AUTHORIZED ||
          requested.ios?.status === IosAuthorizationStatus.PROVISIONAL;
      }

      return isGranted;
    } catch {
      return false;
    }
  }

  syncDailyReminder(
    enabled: boolean,
    timeStr: string
  ): Promise<{ scheduled: boolean; permissionDenied?: boolean }> {
    const run = this.syncQueue.then(() => this.performSyncDailyReminder(enabled, timeStr));
    this.syncQueue = run.catch(() => undefined);
    return run;
  }

  private async performSyncDailyReminder(
    enabled: boolean,
    timeStr: string
  ): Promise<{ scheduled: boolean; permissionDenied?: boolean }> {
    if (Platform.OS === 'web') {
      return { scheduled: false };
    }

    try {
      await cancelAllScheduledNotificationsAsync();

      if (!enabled) {
        return { scheduled: false };
      }

      const hasPermission = await this.ensurePermissions();
      if (!hasPermission) {
        return { scheduled: false, permissionDenied: true };
      }

      const { hour, minute } = parseTime12h(timeStr);

      await scheduleNotificationAsync({
        content: {
          title: 'Naam Jaap — Sadhana Reminder',
          body: `It is ${timeStr}. Begin your sacred mantra chanting in stillness.`,
          sound: true,
          priority: AndroidNotificationPriority.HIGH,
          data: { url: '/(tabs)', isReminder: true },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.DAILY,
          ...(Platform.OS === 'android' ? { channelId: SADHANA_CHANNEL_ID } : {}),
          hour,
          minute,
        },
      });

      return { scheduled: true };
    } catch {
      return { scheduled: false };
    }
  }

  async sendTestNotificationNow(
    timeStr?: string
  ): Promise<{ sent: boolean; permissionDenied?: boolean }> {
    if (Platform.OS === 'web') {
      return { sent: false };
    }

    try {
      const hasPermission = await this.ensurePermissions();
      if (!hasPermission) {
        return { sent: false, permissionDenied: true };
      }

      await scheduleNotificationAsync({
        content: {
          title: 'Naam Jaap — Sadhana Reminder',
          body: timeStr
            ? `Your daily reminder (${timeStr}) is active. Tap to begin chanting.`
            : 'Your daily sadhana reminder is active. Tap to begin chanting.',
          sound: true,
          priority: AndroidNotificationPriority.HIGH,
          data: { url: '/(tabs)', isReminder: true },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 2,
          repeats: false,
          ...(Platform.OS === 'android' ? { channelId: SADHANA_CHANNEL_ID } : {}),
        },
      });

      return { sent: true };
    } catch {
      return { sent: false };
    }
  }
}

export const notificationService = new NotificationService();
