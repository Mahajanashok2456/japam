import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography, getFont } from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';
import { notificationService } from '../../services/notificationService';

interface ReminderTimeModalProps {
  visible: boolean;
  onClose: () => void;
}

const PRESET_TIMES = ['04:30 AM', '06:00 AM', '06:30 PM', '09:00 PM'] as const;

function parseParts(timeStr: string): { hour: number; minute: number; period: 'AM' | 'PM' } {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) {
    return { hour: 4, minute: 30, period: 'AM' };
  }
  const hour = Math.min(12, Math.max(1, parseInt(match[1], 10) || 4));
  const minute = Math.min(59, Math.max(0, parseInt(match[2], 10) || 0));
  const period = match[3].toUpperCase() === 'PM' ? 'PM' : 'AM';
  return { hour, minute, period };
}

function formatTime12h(hour: number, minute: number, period: 'AM' | 'PM'): string {
  const hh = String(Math.min(12, Math.max(1, hour))).padStart(2, '0');
  const mm = String(Math.min(59, Math.max(0, minute))).padStart(2, '0');
  return `${hh}:${mm} ${period}`;
}

export const ReminderTimeModal: React.FC<ReminderTimeModalProps> = ({ visible, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {visible ? <ReminderTimeModalContent onClose={onClose} /> : null}
    </Modal>
  );
};

const ReminderTimeModalContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { preferences, updatePreferences, isDarkTheme } = useSadhana();
  const titleFont = getFont('en', 'heading');
  const initialParsed = parseParts(preferences.dailyReminderTime);

  const [enabled, setEnabled] = useState(preferences.dailyReminderEnabled);
  const [hourText, setHourText] = useState(String(initialParsed.hour).padStart(2, '0'));
  const [minuteText, setMinuteText] = useState(String(initialParsed.minute).padStart(2, '0'));
  const [period, setPeriod] = useState<'AM' | 'PM'>(initialParsed.period);
  const [statusNote, setStatusNote] = useState('');

  const cardBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const warmBg = isDarkTheme ? Colors.eyesClosedSurface : Colors.surfaceWarm;
  const textMain = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const textBody = isDarkTheme ? Colors.eyesClosedText : Colors.textPrimary;
  const textSub = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const borderCol = isDarkTheme ? Colors.eyesClosedBorder : 'rgba(222, 193, 177, 0.5)';
  const accentText = isDarkTheme ? Colors.goldLight : Colors.primaryDark;

  const getCleanTimeString = () => {
    const hNum = Math.min(12, Math.max(1, parseInt(hourText || '4', 10) || 4));
    const mNum = Math.min(59, Math.max(0, parseInt(minuteText || '0', 10) || 0));
    return formatTime12h(hNum, mNum, period);
  };

  const stepHour = (delta: number) => {
    const cur = Math.min(12, Math.max(1, parseInt(hourText || '4', 10) || 4));
    let next = cur + delta;
    if (next > 12) next = 1;
    if (next < 1) next = 12;
    setHourText(String(next).padStart(2, '0'));
  };

  const stepMinute = (delta: number) => {
    const cur = Math.min(59, Math.max(0, parseInt(minuteText || '0', 10) || 0));
    let next = cur + delta;
    if (next >= 60) next = next - 60;
    if (next < 0) next = 60 + next;
    setMinuteText(String(next).padStart(2, '0'));
  };

  const applyPreset = (preset: string) => {
    const parsed = parseParts(preset);
    setHourText(String(parsed.hour).padStart(2, '0'));
    setMinuteText(String(parsed.minute).padStart(2, '0'));
    setPeriod(parsed.period);
    setEnabled(true);
  };

  const handleSave = async () => {
    const nextTime = getCleanTimeString();
    if (enabled && Platform.OS !== 'web') {
      const hasPermission = await notificationService.ensurePermissions();
      if (!hasPermission) {
        setStatusNote('Please allow notifications in Android settings so reminders appear.');
        return;
      }
    }
    updatePreferences({
      dailyReminderEnabled: enabled,
      dailyReminderTime: nextTime,
    });
    onClose();
  };

  const handleSendTest = async () => {
    const nextTime = getCleanTimeString();
    const res = await notificationService.sendTestNotificationNow(nextTime);
    if (res.permissionDenied) {
      setStatusNote('Notification permission denied. Enable notifications in Android settings.');
    } else if (res.sent) {
      setStatusNote('Test notification scheduled! Check your notification bar in 2 seconds.');
    } else {
      setStatusNote('Test notifications require an Android/iOS device.');
    }
  };

  return (
    <View style={styles.overlay}>
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: borderCol }]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="alarm-outline" size={20} color={Colors.primary} />
              <Text style={[styles.title, { fontFamily: titleFont, color: textMain }]}>
                Daily Sadhana Reminder
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={20} color={textSub} />
            </Pressable>
          </View>

          <View style={[styles.toggleRow, { backgroundColor: warmBg, borderColor: borderCol }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: textBody }]}>
                Enable Notification Reminder
              </Text>
              <Text style={[styles.toggleSub, { color: textSub }]}>
                Appears in your notification bar and in-app at your chosen time
              </Text>
            </View>
            <Switch
              value={enabled}
              onValueChange={setEnabled}
              trackColor={{ false: '#CFC5B4', true: Colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Custom Hour : Minute AM/PM Picker */}
          <Text style={[styles.sectionLabel, { color: textSub }]}>CUSTOM TIME</Text>
          <View style={styles.pickerRow}>
            {/* Hour */}
            <View style={[styles.spinnerBox, { backgroundColor: warmBg, borderColor: borderCol }]}>
              <Pressable onPress={() => stepHour(1)} hitSlop={8} style={styles.stepBtn}>
                <Ionicons name="chevron-up" size={18} color={accentText} />
              </Pressable>
              <TextInput
                value={hourText}
                onChangeText={(txt) => setHourText(txt.replace(/[^0-9]/g, '').slice(0, 2))}
                onBlur={() => {
                  const n = Math.min(12, Math.max(1, parseInt(hourText || '4', 10) || 4));
                  setHourText(String(n).padStart(2, '0'));
                }}
                keyboardType="number-pad"
                maxLength={2}
                style={[styles.timeInput, { color: textMain }]}
              />
              <Pressable onPress={() => stepHour(-1)} hitSlop={8} style={styles.stepBtn}>
                <Ionicons name="chevron-down" size={18} color={accentText} />
              </Pressable>
            </View>

            <Text style={[styles.colon, { color: textMain }]}>:</Text>

            {/* Minute */}
            <View style={[styles.spinnerBox, { backgroundColor: warmBg, borderColor: borderCol }]}>
              <Pressable onPress={() => stepMinute(5)} hitSlop={8} style={styles.stepBtn}>
                <Ionicons name="chevron-up" size={18} color={accentText} />
              </Pressable>
              <TextInput
                value={minuteText}
                onChangeText={(txt) => setMinuteText(txt.replace(/[^0-9]/g, '').slice(0, 2))}
                onBlur={() => {
                  const n = Math.min(59, Math.max(0, parseInt(minuteText || '0', 10) || 0));
                  setMinuteText(String(n).padStart(2, '0'));
                }}
                keyboardType="number-pad"
                maxLength={2}
                style={[styles.timeInput, { color: textMain }]}
              />
              <Pressable onPress={() => stepMinute(-5)} hitSlop={8} style={styles.stepBtn}>
                <Ionicons name="chevron-down" size={18} color={accentText} />
              </Pressable>
            </View>

            {/* AM / PM */}
            <View style={styles.periodCol}>
              {(['AM', 'PM'] as const).map((p) => {
                const active = period === p;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setPeriod(p)}
                    style={[
                      styles.periodBtn,
                      { backgroundColor: warmBg, borderColor: borderCol },
                      active && styles.periodBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.periodText,
                        { color: textSub },
                        active && styles.periodTextActive,
                      ]}
                    >
                      {p}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Quick Presets */}
          <Text style={[styles.sectionLabel, { color: textSub }]}>QUICK TIMES</Text>
          <View style={styles.presetsGrid}>
            {PRESET_TIMES.map((preset) => {
              const isSelected = getCleanTimeString() === preset;
              return (
                <Pressable
                  key={preset}
                  onPress={() => applyPreset(preset)}
                  style={[
                    styles.presetPill,
                    { backgroundColor: warmBg, borderColor: borderCol },
                    isSelected && styles.presetPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      { color: textSub },
                      isSelected && styles.presetTextActive,
                    ]}
                  >
                    {preset}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Test Notification Button */}
          <Pressable
            onPress={handleSendTest}
            style={({ pressed }) => [
              styles.testBtn,
              { backgroundColor: warmBg, borderColor: borderCol },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="notifications-outline" size={16} color={accentText} />
            <Text style={[styles.testBtnText, { color: accentText }]}>
              Test Notification Bar Now
            </Text>
          </Pressable>

          {statusNote ? (
            <Text style={[styles.statusNote, { color: accentText }]}>{statusNote}</Text>
          ) : null}

          <View style={styles.actionsRow}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: textSub }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
            >
              <Text style={styles.saveText}>Save Reminder</Text>
            </Pressable>
          </View>
        </View>
      </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: Radii.xxl,
    borderWidth: 1.2,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.lg,
    borderWidth: 1,
  },
  toggleTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '600',
  },
  toggleSub: {
    fontFamily: Typography.fontSans,
    fontSize: 10.5,
    lineHeight: 14,
    marginTop: 1,
  },
  sectionLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  spinnerBox: {
    width: 78,
    borderRadius: Radii.lg,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  stepBtn: {
    paddingVertical: 4,
    paddingHorizontal: 14,
  },
  timeInput: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 2,
    width: 56,
  },
  colon: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 28,
    fontWeight: '700',
  },
  periodCol: {
    gap: 6,
    marginLeft: 4,
  },
  periodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  periodBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  periodText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '700',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  presetPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  presetText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
  },
  presetTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  testBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  statusNote: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  cancelBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  cancelText: {
    fontFamily: Typography.fontSans,
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radii.md,
  },
  saveText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
});
