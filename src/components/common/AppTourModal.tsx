import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radii, Spacing, Typography, getFont } from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';

interface AppTourModalProps {
  visible: boolean;
  onFinish: () => void;
}

type TourRoute = '/(tabs)' | '/(tabs)/mantras' | '/(tabs)/progress' | '/(tabs)/settings';

interface TourStep {
  route: TourRoute;
  placement: 'top' | 'bottom';
  pointer: 'up' | 'down' | 'none';
  stepLabel: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const TOUR_STEPS: TourStep[] = [
  {
    route: '/(tabs)',
    placement: 'bottom',
    pointer: 'up',
    stepLabel: 'Chant',
    title: 'Tap Anywhere to Count',
    description:
      'Tap the Mala circle or screen for each chant. Your active mantra and round dots sit cleanly in the center.',
    icon: 'radio-button-on-outline',
  },
  {
    route: '/(tabs)',
    placement: 'top',
    pointer: 'down',
    stepLabel: 'Controls',
    title: 'Rounds, Auto-Japa & Reset',
    description:
      'Tap "Round 1 of X" to set your custom rounds. Below are Undo Bead, hands-free Auto-Japa, and Reset.',
    icon: 'repeat-outline',
  },
  {
    route: '/(tabs)/mantras',
    placement: 'bottom',
    pointer: 'up',
    stepLabel: 'Mantras',
    title: 'Popular & Custom Mantras',
    description:
      'Switch among unlocked mantras or add up to 2 custom mantras. You can edit rounds directly on each card.',
    icon: 'book-outline',
  },
  {
    route: '/(tabs)/progress',
    placement: 'bottom',
    pointer: 'up',
    stepLabel: 'Progress',
    title: 'Streak, Weekly Total & Sankalpa',
    description:
      'Track today’s chants, daily streak, weekly chart, and Sankalpa vow—plus quick access to Daily Reminders.',
    icon: 'bar-chart-outline',
  },
  {
    route: '/(tabs)/settings',
    placement: 'bottom',
    pointer: 'up',
    stepLabel: 'Settings',
    title: 'Dark Mode, Sound & Reminders',
    description:
      'Set Mala size (108/54/27/Custom), Dark Mode, Temple Bell or Silent, Vibration, Language, and custom reminder time.',
    icon: 'settings-outline',
  },
  {
    route: '/(tabs)',
    placement: 'top',
    pointer: 'up',
    stepLabel: 'Cloud Save',
    title: 'Guest (Temporary) vs Google',
    description:
      'Guest mode is temporary on this device only. Sign in with Google anytime to back up to Cloud—this banner disappears once signed in.',
    icon: 'cloud-done-outline',
  },
];

export const AppTourModal: React.FC<AppTourModalProps> = ({ visible, onFinish }) => {
  if (!visible) return null;
  return <AppTourCoachmark onFinish={onFinish} />;
};

const AppTourCoachmark: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkTheme } = useSadhana();
  const [stepIndex, setStepIndex] = useState(0);

  const step = TOUR_STEPS[stepIndex];
  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const titleFont = getFont('en', 'heading');

  // Navigate the actual app screen to the place being explained
  useEffect(() => {
    router.navigate(step.route);
  }, [router, step.route]);

  const cardBg = isDarkTheme ? '#241D14' : '#FFFDF8';
  const warmBg = isDarkTheme ? '#2F261A' : '#FFF3E4';
  const textMain = isDarkTheme ? Colors.eyesClosedText : '#4A120B';
  const textSub = isDarkTheme ? Colors.eyesClosedTextMuted : '#6B4235';
  const borderCol = isDarkTheme ? 'rgba(240, 191, 96, 0.5)' : '#E8751A';

  const handleFinish = () => {
    router.navigate('/(tabs)');
    onFinish();
  };

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      {/* Subtle non-obscuring scrim so the real screen remains clearly visible behind */}
      <View style={styles.lightScrim} pointerEvents="auto" />

      <View
        pointerEvents="box-none"
        style={[
          styles.anchorWrap,
          step.placement === 'top'
            ? { top: Math.max(insets.top + 52, 68) }
            : { bottom: Math.max(insets.bottom + 76, 84) },
        ]}
      >
        <View style={[styles.dialogCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
          {/* Upward Pointer Caret */}
          {step.pointer === 'up' ? (
            <View
              style={[
                styles.caretUp,
                { borderBottomColor: borderCol },
              ]}
            />
          ) : null}

          {/* Compact Header */}
          <View style={styles.topRow}>
            <View style={[styles.stepPill, { backgroundColor: warmBg }]}>
              <Ionicons name={step.icon} size={13} color={Colors.primary} />
              <Text
                style={[
                  styles.stepPillText,
                  { color: isDarkTheme ? Colors.goldLight : Colors.primaryDark },
                ]}
              >
                {step.stepLabel} • {stepIndex + 1}/{TOUR_STEPS.length}
              </Text>
            </View>

            <Pressable onPress={onFinish} hitSlop={10} style={styles.skipBtn}>
              <Text style={[styles.skipText, { color: textSub }]}>Skip</Text>
            </Pressable>
          </View>

          {/* Concise Title & Explanation */}
          <Text style={[styles.title, { fontFamily: titleFont, color: textMain }]}>
            {step.title}
          </Text>
          <Text style={[styles.desc, { color: textSub }]}>{step.description}</Text>

          {/* Compact Footer: Dots + Back / Next */}
          <View style={styles.footerRow}>
            <View style={styles.dotsRow}>
              {TOUR_STEPS.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.dot,
                    idx === stepIndex
                      ? styles.dotActive
                      : {
                          backgroundColor: isDarkTheme
                            ? 'rgba(240, 191, 96, 0.25)'
                            : 'rgba(212, 166, 74, 0.35)',
                        },
                  ]}
                />
              ))}
            </View>

            <View style={styles.actionsRow}>
              {stepIndex > 0 ? (
                <Pressable
                  onPress={() => setStepIndex((i) => Math.max(0, i - 1))}
                  style={({ pressed }) => [
                    styles.backBtn,
                    { backgroundColor: warmBg },
                    pressed && styles.pressed,
                  ]}
                  hitSlop={6}
                >
                  <Text style={[styles.backText, { color: textMain }]}>Back</Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => {
                  if (isLast) {
                    handleFinish();
                  } else {
                    setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
                  }
                }}
                style={({ pressed }) => [styles.nextBtn, pressed && styles.pressed]}
                hitSlop={6}
              >
                <Text style={styles.nextText}>{isLast ? 'Done' : 'Next'}</Text>
                <Ionicons
                  name={isLast ? 'checkmark' : 'arrow-forward'}
                  size={13}
                  color="#FFFFFF"
                />
              </Pressable>
            </View>
          </View>

          {/* Downward Pointer Caret */}
          {step.pointer === 'down' ? (
            <View
              style={[
                styles.caretDown,
                { borderTopColor: borderCol },
              ]}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlayRoot: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 900,
    elevation: 20,
  },
  lightScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
  },
  anchorWrap: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    alignItems: 'center',
  },
  dialogCard: {
    width: '100%',
    maxWidth: 336,
    borderRadius: Radii.xl,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    gap: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
    position: 'relative',
  },
  caretUp: {
    position: 'absolute',
    top: -9,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  caretDown: {
    position: 'absolute',
    bottom: -9,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radii.full,
  },
  stepPillText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  skipBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  skipText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 1,
  },
  desc: {
    fontFamily: Typography.fontSans,
    fontSize: 12.5,
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 5.5,
    height: 5.5,
    borderRadius: 3,
  },
  dotActive: {
    width: 14,
    backgroundColor: Colors.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radii.full,
  },
  backText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: Radii.full,
  },
  nextText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
