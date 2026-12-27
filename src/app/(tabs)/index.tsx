import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertTriangle,
  CircleDot,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Undo2,
} from 'lucide-react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { PLAIN_MALA_ID } from '../../constants/initialData';
import {
  Colors,
  Gradients,
  Radii,
  Shadows,
  Spacing,
  Typography,
  getFont,
} from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';
import { MalaLoop } from '../../components/common/MalaLoop';
import { MalaCompleteModal } from '../../components/common/MalaCompleteModal';
import { AccountChoiceModal } from '../../components/common/AccountChoiceModal';
import { RoundsPickerModal } from '../../components/common/RoundsPickerModal';
import { TempleAtmosphereBackdrop } from '../../components/common/TempleAtmosphereBackdrop';

const AUTO_JAPA_BPM = 30; // Fixed gentle 2 seconds/bead pace

export default function ChantScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const {
    activeMantra,
    currentBead,
    currentRound,
    lastCompletedRound,
    totalRounds,
    malaTotal,
    incrementBead,
    undoBead,
    resetRound,
    selectMantra,
    preferences,
    isDarkTheme,
    isMalaCompleteModalVisible,
    dismissMalaCompleteModal,
    isAccountPromptVisible,
    setAccountPromptVisible,
    isAppTourVisible,
    setAppTourVisible,
    isInitialized,
    hasOnboarded,
    chooseGuestMode,
  } = useSadhana();

  const shouldPromptAccountChoice =
    isInitialized &&
    hasOnboarded &&
    !preferences.hasChosenAccountMode &&
    !isMalaCompleteModalVisible;

  const [isAutoJapaActive, setIsAutoJapaActive] = useState(false);
  const [isResetModalVisible, setIsResetModalVisible] = useState(false);
  const [isPlainSwitchModalVisible, setIsPlainSwitchModalVisible] = useState(false);
  const [isRoundsModalVisible, setIsRoundsModalVisible] = useState(false);

  const hasAutoOpenedTourRef = useRef(false);
  const incrementBeadRef = useRef(incrementBead);
  useEffect(() => {
    incrementBeadRef.current = incrementBead;
  }, [incrementBead]);

  // Show guided App Tour once after account mode is chosen
  useEffect(() => {
    if (
      !hasAutoOpenedTourRef.current &&
      isInitialized &&
      hasOnboarded &&
      preferences.hasChosenAccountMode &&
      !preferences.hasCompletedAppTour &&
      !isAccountPromptVisible &&
      !shouldPromptAccountChoice &&
      !isMalaCompleteModalVisible &&
      !isResetModalVisible &&
      !isRoundsModalVisible
    ) {
      hasAutoOpenedTourRef.current = true;
      setAppTourVisible(true);
    }
  }, [
    isInitialized,
    hasOnboarded,
    preferences.hasChosenAccountMode,
    preferences.hasCompletedAppTour,
    isAccountPromptVisible,
    shouldPromptAccountChoice,
    isMalaCompleteModalVisible,
    isResetModalVisible,
    isRoundsModalVisible,
    setAppTourVisible,
  ]);

  // Keep screen awake only while Chant tab is focused; pause Auto-Japa on blur
  useFocusEffect(
    useCallback(() => {
      activateKeepAwakeAsync('japam-chant').catch(() => {});
      return () => {
        deactivateKeepAwake('japam-chant').catch(() => {});
        setIsAutoJapaActive(false);
      };
    }, [])
  );

  // Auto-Japa gentle background pace
  useEffect(() => {
    if (
      !isAutoJapaActive ||
      isMalaCompleteModalVisible ||
      isResetModalVisible ||
      isRoundsModalVisible ||
      isAppTourVisible
    ) {
      return;
    }
    const intervalMs = Math.round(60000 / AUTO_JAPA_BPM);
    const timer = setInterval(() => {
      incrementBeadRef.current();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    isAutoJapaActive,
    isMalaCompleteModalVisible,
    isResetModalVisible,
    isRoundsModalVisible,
    isAppTourVisible,
  ]);

  // Curated invocation phrase for the inner mala disc
  const isPlainMalaActive = activeMantra.id === PLAIN_MALA_ID;
  const displayMantraTitle = isPlainMalaActive
    ? t('mantras.plainMalaTitle', activeMantra.title)
    : activeMantra.title;

  const discInvocationText = useMemo(() => {
    if (activeMantra.id === PLAIN_MALA_ID) {
      return t('mantras.plainMalaTitle', 'Plain Mala');
    }
    if (activeMantra.id === 'om-namah-shivaya') {
      return preferences.language === 'te'
        ? 'ఓం నమః శివాయ'
        : preferences.language === 'hi'
        ? 'ॐ नमः शिवाय'
        : 'Om Namah Shivaya';
    }
    if (activeMantra.id === 'krishna-vasudeva') {
      return preferences.language === 'te'
        ? 'ఓం నమో భగవతే వాసుదేవాయ'
        : preferences.language === 'hi'
        ? 'ॐ नमो भगवते वासुदेवाय'
        : 'Om Namo Bhagavate Vasudevaya';
    }
    if (activeMantra.id === 'gayatri-mantra') {
      return preferences.language === 'te'
        ? 'ఓం భూర్భువః స్వః'
        : preferences.language === 'hi'
        ? 'ॐ भूर्भुवः स्वः'
        : 'Gayatri Mantra';
    }
    if (activeMantra.id === 'maha-mrityunjaya') {
      return preferences.language === 'te'
        ? 'ఓం త్ర్యంబకం'
        : preferences.language === 'hi'
        ? 'ॐ त्र्यम्बकं'
        : 'Om Tryambakam';
    }
    if (activeMantra.id === 'hare-krishna') {
      return preferences.language === 'te'
        ? 'హరే కృష్ణ'
        : preferences.language === 'hi'
        ? 'हरे कृष्ण'
        : 'Hare Krishna';
    }
    if (activeMantra.id === 'ganesha-moola') {
      return preferences.language === 'te'
        ? 'ఓం గం గణపతయే'
        : preferences.language === 'hi'
        ? 'ॐ गं गणपतये'
        : 'Om Gam Ganapataye';
    }
    const raw =
      preferences.language === 'te'
        ? activeMantra.scriptText.te || activeMantra.title
        : preferences.language === 'hi'
        ? activeMantra.scriptText.hi || activeMantra.title
        : activeMantra.scriptText.en || activeMantra.title;
    const firstPart = raw.split(/[,।|\n]/)[0].trim();
    return firstPart.length > 22 ? firstPart.slice(0, 22) + '...' : firstPart;
  }, [activeMantra, preferences.language, t]);

  const scriptFont = getFont(preferences.language, 'heading');
  const titleFont = getFont('en', 'heading');

  // Adapt Mala & spacing dynamically to every mobile aspect ratio (tall, compact, narrow, web)
  const tabBarHeight = 64 + Math.max(insets.bottom, 10);
  const availableHeight = Math.max(360, height - insets.top - tabBarHeight);
  const maxMalaByWidth = width - 36;
  // Total visual height includes ~14% bottom mandala petal overhang + top/bottom controls
  const maxMalaByHeight = (availableHeight - 160) / 1.24;
  const malaSize = Math.round(
    Math.max(210, Math.min(346, maxMalaByWidth, maxMalaByHeight))
  );
  const mandalaBottomOverhang = Math.round(malaSize * 0.14);
  const isCompactScreen = availableHeight < 580 || width < 350;

  const isGuest = preferences.authProvider === 'guest';

  const handleConfirmReset = () => {
    if (currentBead <= 0) return;
    setIsAutoJapaActive(false);
    setIsResetModalVisible(true);
  };

  const handleToggleAutoJapa = () => {
    setIsAutoJapaActive((prev) => !prev);
  };

  const handleQuickPlainMalaPress = () => {
    setIsAutoJapaActive(false);
    if (isPlainMalaActive) {
      router.push('/(tabs)/mantras');
      return;
    }
    if (currentBead > 0) {
      setIsPlainSwitchModalVisible(true);
      return;
    }
    selectMantra(PLAIN_MALA_ID);
  };

  const modalCardBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const modalWarmBg = isDarkTheme ? Colors.eyesClosedSurface : Colors.surfaceWarm;
  const modalTextMain = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const modalTextSub = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const modalBorderCol = isDarkTheme ? Colors.eyesClosedBorder : Colors.borderGold;
  const controlIconColor = isDarkTheme ? Colors.goldLight : Colors.textPrimary;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.safeArea,
        isDarkTheme && styles.safeAreaDark,
      ]}
    >
      {/* Clean Warm Temple Ivory & Saffron Gold Ambient Surface */}
      <TempleAtmosphereBackdrop isDark={isDarkTheme} />

      {/* Full screen tap zone */}
      <Pressable
        onPress={incrementBead}
        style={styles.fullScreenPressable}
      >
        {/* Top Area: Temporary Guest warning ONLY (vanishes on Google Sign-In) */}
        <View style={styles.topArea}>
          {isGuest ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setAccountPromptVisible(true);
              }}
              hitSlop={6}
              style={({ pressed }) => [
                styles.statusPill,
                {
                  backgroundColor: isDarkTheme ? '#281A10' : '#FFF3E8',
                  borderColor: 'rgba(220, 107, 25, 0.35)',
                },
                pressed && styles.pressed,
              ]}
            >
              <AlertTriangle
                size={13}
                color={isDarkTheme ? Colors.goldLight : Colors.primaryDark}
                strokeWidth={2}
              />
              <Text
                style={[
                  styles.statusPillText,
                  { color: isDarkTheme ? Colors.goldLight : Colors.primaryDark },
                ]}
              >
                Guest (Temporary) • Tap to Cloud Sync
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Center Canvas: 108-Bead Rudraksha Mala with Sculpted Lotus Flower Crown */}
        <View style={styles.canvas}>
          <MalaLoop
            currentBead={currentBead}
            totalBeads={malaTotal}
            currentRound={currentRound}
            totalRounds={totalRounds}
            scriptText={discInvocationText}
            scriptFont={scriptFont}
            isEyesClosed={isDarkTheme}
            size={malaSize}
            onTap={incrementBead}
            onPressRounds={() => setIsRoundsModalVisible(true)}
          />

          {/* Lightened Centered Rounds Pill positioned cleanly below the lotus mandala */}
          <View
            style={[
              styles.promptContainer,
              { marginTop: mandalaBottomOverhang + 12 },
            ]}
          >
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setIsRoundsModalVisible(true);
              }}
              hitSlop={8}
              style={({ pressed }) => [
                styles.roundsCenterPill,
                isDarkTheme && styles.roundsCenterPillDark,
                pressed && styles.pressed,
              ]}
            >
              <Repeat
                size={12.5}
                color={isDarkTheme ? 'rgba(236, 192, 100, 0.8)' : '#9C7B68'}
                strokeWidth={1.85}
              />
              <Text
                style={[
                  styles.roundsCenterText,
                  { color: isDarkTheme ? 'rgba(246, 235, 218, 0.8)' : '#7D6051' },
                ]}
              >
                {t('counter.roundOf', { current: currentRound, total: totalRounds })}
              </Text>
            </Pressable>

            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                handleQuickPlainMalaPress();
              }}
              hitSlop={8}
              style={({ pressed }) => [
                styles.roundsCenterPill,
                isDarkTheme && styles.roundsCenterPillDark,
                pressed && styles.pressed,
              ]}
            >
              <CircleDot
                size={12.5}
                color={isDarkTheme ? 'rgba(236, 192, 100, 0.8)' : '#9C7B68'}
                strokeWidth={1.85}
              />
              <Text
                style={[
                  styles.roundsCenterText,
                  { color: isDarkTheme ? 'rgba(246, 235, 218, 0.8)' : '#7D6051' },
                ]}
              >
                {isPlainMalaActive
                  ? t('counter.switchMantra', 'Mantras')
                  : t('mantras.plainMalaTitle', 'Plain Mala')}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Bottom Auxiliary Controls: Undo, Auto-Japa, Reset */}
        <View
          style={[
            styles.bottomBar,
            isCompactScreen && { paddingBottom: Spacing.sm, paddingHorizontal: Spacing.sm },
          ]}
        >
          {/* Undo Bead */}
          <Pressable
            onPress={undoBead}
            disabled={currentBead <= 0}
            style={({ pressed }) => [
              styles.controlBtn,
              isDarkTheme && styles.controlBtnDark,
              currentBead <= 0 && styles.controlBtnDisabled,
              pressed && styles.pressed,
            ]}
            hitSlop={6}
          >
            <Undo2 size={15} color={controlIconColor} strokeWidth={1.9} />
            <Text
              style={[
                styles.controlBtnText,
                isDarkTheme && styles.controlBtnTextDark,
              ]}
            >
              {t('counter.undo', 'Undo Bead')}
            </Text>
          </Pressable>

          {/* Auto-Japa Pill */}
          <Pressable
            onPress={handleToggleAutoJapa}
            style={({ pressed }) => [
              styles.autoBtnWrap,
              !isAutoJapaActive && styles.controlBtn,
              !isAutoJapaActive && isDarkTheme && styles.controlBtnDark,
              pressed && styles.pressed,
            ]}
            hitSlop={6}
          >
            {isAutoJapaActive ? (
              <LinearGradient
                colors={[...Gradients.saffronButton]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.autoBtnActiveGrad}
              >
                <Pause size={14} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={[styles.controlBtnText, { color: '#FFFFFF' }]}>
                  {t('counter.autoJapaOn', 'Auto-Japa On')}
                </Text>
              </LinearGradient>
            ) : (
              <>
                <Play size={14} color={controlIconColor} strokeWidth={2} />
                <Text
                  style={[
                    styles.controlBtnText,
                    isDarkTheme && styles.controlBtnTextDark,
                  ]}
                >
                  {t('counter.autoJapa', 'Auto-Japa')}
                </Text>
              </>
            )}
          </Pressable>

          {/* Reset */}
          <Pressable
            onPress={handleConfirmReset}
            disabled={currentBead <= 0}
            style={({ pressed }) => [
              styles.controlBtn,
              isDarkTheme && styles.controlBtnDark,
              currentBead <= 0 && styles.controlBtnDisabled,
              pressed && styles.pressed,
            ]}
            hitSlop={6}
          >
            <RotateCcw size={15} color={controlIconColor} strokeWidth={1.9} />
            <Text
              style={[
                styles.controlBtnText,
                isDarkTheme && styles.controlBtnTextDark,
              ]}
            >
              {t('counter.reset', 'Reset')}
            </Text>
          </Pressable>
        </View>
      </Pressable>

      {/* Sanctuary-Themed Reset Confirmation Modal */}
      <Modal
        visible={isResetModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsResetModalVisible(false)}
      >
        <View style={styles.resetOverlay}>
          <View
            style={[
              styles.resetCard,
              { backgroundColor: modalCardBg, borderColor: modalBorderCol },
            ]}
          >
            <View style={[styles.resetIconCircle, { backgroundColor: modalWarmBg }]}>
              <RotateCcw size={24} color={Colors.primary} strokeWidth={2} />
            </View>

            <Text style={[styles.resetTitle, { fontFamily: titleFont, color: modalTextMain }]}>
              {t('counter.reset', 'Reset Round')}
            </Text>
            <Text style={[styles.resetDesc, { color: modalTextSub }]}>
              {t('counter.resetConfirm', 'Reset current Mala count back to bead 0?')}
            </Text>

            <View style={styles.resetBtnRow}>
              <Pressable
                onPress={() => setIsResetModalVisible(false)}
                style={({ pressed }) => [
                  styles.resetCancelBtn,
                  { backgroundColor: modalWarmBg, borderColor: modalBorderCol },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.resetCancelText, { color: modalTextMain }]}>
                  {t('counter.resetCancel', 'Keep Counting')}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setIsResetModalVisible(false);
                  resetRound();
                }}
                style={({ pressed }) => [{ flex: 1 }, pressed && styles.pressed]}
              >
                <LinearGradient
                  colors={[...Gradients.saffronButton]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.resetConfirmBtn}
                >
                  <Text style={styles.resetConfirmText}>
                    {t('counter.resetConfirmAction', 'Reset Round')}
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Switch to Plain Mala Confirmation Modal (when round is in progress) */}
      <Modal
        visible={isPlainSwitchModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPlainSwitchModalVisible(false)}
      >
        <View style={styles.resetOverlay}>
          <View
            style={[
              styles.resetCard,
              { backgroundColor: modalCardBg, borderColor: modalBorderCol },
            ]}
          >
            <View style={[styles.resetIconCircle, { backgroundColor: modalWarmBg }]}>
              <CircleDot size={24} color={Colors.primary} strokeWidth={2} />
            </View>

            <Text style={[styles.resetTitle, { fontFamily: titleFont, color: modalTextMain }]}>
              {t('counter.switchToPlainMalaTitle', 'Switch to Plain Mala?')}
            </Text>
            <Text style={[styles.resetDesc, { color: modalTextSub }]}>
              {t(
                'counter.switchToPlainMalaDesc',
                'Switching mid-round will reset the current mala bead count to 0.'
              )}
            </Text>

            <View style={styles.resetBtnRow}>
              <Pressable
                onPress={() => setIsPlainSwitchModalVisible(false)}
                style={({ pressed }) => [
                  styles.resetCancelBtn,
                  { backgroundColor: modalWarmBg, borderColor: modalBorderCol },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.resetCancelText, { color: modalTextMain }]}>
                  {t('counter.resetCancel', 'Keep Counting')}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setIsPlainSwitchModalVisible(false);
                  selectMantra(PLAIN_MALA_ID);
                }}
                style={({ pressed }) => [{ flex: 1 }, pressed && styles.pressed]}
              >
                <LinearGradient
                  colors={[...Gradients.saffronButton]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.resetConfirmBtn}
                >
                  <Text style={styles.resetConfirmText}>
                    {t('mantras.plainMalaTitle', 'Plain Mala')}
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Session Rounds Modal */}
      <RoundsPickerModal
        visible={isRoundsModalVisible}
        mantraId={activeMantra.id}
        mantraTitle={displayMantraTitle}
        initialRounds={totalRounds}
        onClose={() => setIsRoundsModalVisible(false)}
      />

      {/* Completion Modal */}
      <MalaCompleteModal
        visible={isMalaCompleteModalVisible}
        round={lastCompletedRound}
        totalRounds={totalRounds}
        malaSize={malaTotal}
        mantraTitle={displayMantraTitle}
        onContinue={dismissMalaCompleteModal}
      />

      {/* Guest vs Google Login Account Choice Modal */}
      <AccountChoiceModal
        visible={isAccountPromptVisible || shouldPromptAccountChoice}
        onClose={() => {
          setAccountPromptVisible(false);
          if (!preferences.hasChosenAccountMode) {
            chooseGuestMode();
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safeAreaDark: {
    backgroundColor: Colors.eyesClosedBg,
  },
  fullScreenPressable: {
    flex: 1,
    justifyContent: 'space-between',
    zIndex: 5,
  },
  topArea: {
    minHeight: 34,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: Radii.full,
    borderWidth: 1,
    ...Shadows.subtle,
  },
  statusPillText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11.5,
    fontWeight: '600',
  },
  canvas: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    zIndex: 10,
  },
  promptContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.xs,
  },
  roundsCenterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: Radii.full,
    backgroundColor: 'rgba(255, 253, 248, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(201, 150, 50, 0.24)',
  },
  roundsCenterPillDark: {
    backgroundColor: 'rgba(36, 29, 20, 0.65)',
    borderColor: 'rgba(236, 192, 100, 0.2)',
  },
  roundsCenterText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: 6,
    zIndex: 20,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceIvory,
    borderWidth: 1,
    borderColor: Colors.borderGold,
    ...Shadows.subtle,
  },
  controlBtnDark: {
    backgroundColor: Colors.eyesClosedCard,
    borderColor: 'rgba(236, 192, 100, 0.28)',
    shadowColor: '#000',
  },
  controlBtnDisabled: {
    opacity: 0.35,
  },
  controlBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  controlBtnTextDark: {
    color: Colors.goldLight,
  },
  autoBtnWrap: {
    borderRadius: Radii.full,
    overflow: 'hidden',
  },
  autoBtnActiveGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.full,
    ...Shadows.saffronGlow,
  },
  resetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 12, 8, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  resetCard: {
    width: '100%',
    maxWidth: 330,
    borderRadius: Radii.xxl,
    padding: Spacing.xl,
    borderWidth: 1,
    alignItems: 'center',
    ...Shadows.diya,
  },
  resetIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: 'rgba(220, 107, 25, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  resetTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  resetDesc: {
    fontFamily: Typography.fontSans,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: Spacing.lg,
  },
  resetBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
  },
  resetCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetCancelText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '600',
  },
  resetConfirmBtn: {
    paddingVertical: 12,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetConfirmText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
