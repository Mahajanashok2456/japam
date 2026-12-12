import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

class HapticService {
  /**
   * Crisp tactile feedback on each bead count.
   * Uses Medium impact on Android/iOS so every chant is reliably felt, with Vibration fallback.
   */
  async triggerBeadTap(enabled = true): Promise<void> {
    if (!enabled || Platform.OS === 'web') return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      try {
        Vibration.vibrate(25);
      } catch {
        // ignore if vibrator unavailable
      }
    }
  }

  /**
   * Distinct celebratory haptic pulse upon consecrating a complete Mala (Meru completion)
   */
  async triggerMalaComplete(enabled = true): Promise<void> {
    if (!enabled || Platform.OS === 'web') return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(async () => {
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch {
          try {
            Vibration.vibrate(45);
          } catch {
            // ignore
          }
        }
      }, 150);
    } catch {
      try {
        Vibration.vibrate([0, 50, 70, 80]);
      } catch {
        // ignore
      }
    }
  }

  /**
   * Selection feedback for buttons and settings toggles
   */
  async triggerSelection(enabled = true): Promise<void> {
    if (!enabled || Platform.OS === 'web') return;
    try {
      await Haptics.selectionAsync();
    } catch {
      try {
        Vibration.vibrate(15);
      } catch {
        // ignore
      }
    }
  }

  /**
   * Explicit vibration test for Settings verification
   */
  async triggerTestVibration(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      if (Platform.OS === 'android') {
        setTimeout(() => {
          try {
            Vibration.vibrate(35);
          } catch {
            // ignore
          }
        }, 120);
      }
      return true;
    } catch {
      try {
        Vibration.vibrate([0, 40, 70, 50]);
        return true;
      } catch {
        return false;
      }
    }
  }
}

export const hapticService = new HapticService();
