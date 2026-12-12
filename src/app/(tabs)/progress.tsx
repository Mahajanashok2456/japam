import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlarmClock,
  AlertTriangle,
  ArrowLeft,
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Flag,
  Infinity as InfinityIcon,
  Pencil,
  Square,
  Star,
  Sun,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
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
import { AccountChoiceModal } from '../../components/common/AccountChoiceModal';
import { ReminderTimeModal } from '../../components/common/ReminderTimeModal';
import { SacredFlameEmblem } from '../../components/common/SacredIcons';

export default function ProgressScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    stats,
    preferences,
    isDarkTheme,
    setSankalpaGoal,
    updateDailyTarget,
  } = useSadhana();

  const [selectedDayIdx, setSelectedDayIdx] = useState<number | null>(null);
  const [showSankalpaModal, setShowSankalpaModal] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [dailyTargetInput, setDailyTargetInput] = useState(String(stats.todayTarget || 500));
  const [sankalpaTitleInput, setSankalpaTitleInput] = useState(
    stats.activeSankalpaTitle || 'Peace & Inner Clarity'
  );
  const [sankalpaGoalInput, setSankalpaGoalInput] = useState(
    stats.activeSankalpaGoal > 0 ? String(stats.activeSankalpaGoal) : '10000'
  );
  const [resetSankalpaProgress, setResetSankalpaProgress] = useState(false);

  const titleFont = getFont('en', 'heading');

  const bg = isDarkTheme ? Colors.eyesClosedBg : Colors.background;
  const cardBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const warmBg = isDarkTheme ? Colors.eyesClosedSurface : Colors.surfaceWarm;
  const textMain = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const textBody = isDarkTheme ? Colors.eyesClosedText : Colors.textPrimary;
  const textSub = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const textDim = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textTertiary;
  const borderCol = isDarkTheme ? Colors.eyesClosedBorder : Colors.borderLight;
  const accentText = isDarkTheme ? Colors.goldLight : Colors.primaryDark;
  const barInactive = isDarkTheme ? '#342C20' : '#E8DCC8';

  const isGuest = preferences.authProvider === 'guest';

  const hasSankalpaGoal = stats.activeSankalpaGoal > 0;
  const sankalpaPercent = hasSankalpaGoal
    ? Math.min(100, (stats.activeSankalpaProgress / stats.activeSankalpaGoal) * 100).toFixed(1)
    : '0.0';
  const remainingChants = hasSankalpaGoal
    ? Math.max(0, stats.activeSankalpaGoal - stats.activeSankalpaProgress)
    : 0;

  const weeklyTotal = stats.weeklyRecords.reduce((sum, r) => sum + r.count, 0);
  const activeWeekDays = stats.weeklyRecords.filter((r) => r.count > 0);
  const avgChantsPerDay =
    activeWeekDays.length > 0 ? Math.round(weeklyTotal / activeWeekDays.length) : 0;

  const paceForEstimate = avgChantsPerDay > 0 ? avgChantsPerDay : Math.max(1, stats.todayTarget);
  const daysToFinish = hasSankalpaGoal ? Math.ceil(remainingChants / paceForEstimate) : 0;
  const estimatedCompletionDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + daysToFinish);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  })();

  const maxWeeklyCount = Math.max(
    stats.todayTarget,
    108,
    ...stats.weeklyRecords.map((r) => r.count)
  );

  const PLOT_HEIGHT = 116;
  const targetLineBottom = Math.min(
    PLOT_HEIGHT,
    Math.max(10, Math.round((stats.todayTarget / maxWeeklyCount) * PLOT_HEIGHT))
  );

  const formatChartCount = (count: number): string => {
    if (count < 1000) return String(count);
    if (count < 100000) {
      const k = (count / 1000).toFixed(count % 1000 === 0 ? 0 : 1).replace(/\.0$/, '');
      return `${k}k`;
    }
    if (count < 1000000) {
      return `${Math.round(count / 1000)}k`;
    }
    const m = (count / 1000000).toFixed(1).replace(/\.0$/, '');
    return `${m}M`;
  };

  const handleOpenSankalpaEditor = () => {
    setSankalpaTitleInput(stats.activeSankalpaTitle || 'Peace & Inner Clarity');
    setSankalpaGoalInput(
      stats.activeSankalpaGoal > 0 ? String(stats.activeSankalpaGoal) : '10000'
    );
    setResetSankalpaProgress(false);
    setShowSankalpaModal(true);
  };

  const handleSaveSankalpa = () => {
    const parsedGoal = parseInt(sankalpaGoalInput.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(parsedGoal) && parsedGoal > 0) {
      setSankalpaGoal(sankalpaTitleInput, parsedGoal, resetSankalpaProgress);
      setShowSankalpaModal(false);
    }
  };

  const handleOpenTargetEditor = () => {
    setDailyTargetInput(String(stats.todayTarget || 500));
    setShowTargetModal(true);
  };

  const handleSaveDailyTarget = () => {
    const parsed = parseInt(dailyTargetInput.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(parsed) && parsed > 0) {
      updateDailyTarget(parsed);
      setShowTargetModal(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safeArea, { backgroundColor: bg }]}>
      {/* Top App Bar */}
      <View style={[styles.topBar, { borderBottomColor: borderCol }]}>
        <Pressable
          onPress={() => router.push('/(tabs)')}
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          hitSlop={8}
        >
          <ArrowLeft size={21} color={accentText} strokeWidth={2} />
        </Pressable>

        <View style={styles.topBarCenter}>
          <Text style={[styles.topBarTitle, { fontFamily: titleFont, color: textMain }]}>
            {t('progress.title')}
          </Text>
          <Text style={[styles.topBarSubtitle, { color: textDim }]}>
            {t('progress.sacredJourney')}
          </Text>
        </View>

        <Pressable
          onPress={() => setShowReminderModal(true)}
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          hitSlop={8}
        >
          <Bell size={20} color={accentText} strokeWidth={1.9} />
          {preferences.dailyReminderEnabled && <View style={styles.notifDot} />}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Guest Temporary Storage Warning */}
        {isGuest ? (
          <Pressable
            onPress={() => setShowAuthModal(true)}
            style={({ pressed }) => [
              styles.guestWarningCard,
              {
                backgroundColor: isDarkTheme ? '#291B10' : '#FFF3E8',
                borderColor: 'rgba(220, 107, 25, 0.45)',
              },
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.guestWarningRow}>
              <AlertTriangle size={19} color={Colors.primary} strokeWidth={2} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.guestWarningTitle, { color: textMain }]}>
                  Temporary Local Save (Guest Mode)
                </Text>
                <Text style={[styles.guestWarningText, { color: textSub }]}>
                  Your mala counts are stored only on this device and will be lost if you uninstall
                  the app. Tap to sign in with Google and save to Cloud.
                </Text>
              </View>
              <ChevronRight size={18} color={Colors.primary} strokeWidth={2} />
            </View>
          </Pressable>
        ) : null}

        {/* Top Summary Hero Card */}
        <View style={[styles.summaryCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
          {/* Left: Today's Chants */}
          <View style={styles.summaryHalf}>
            <View style={styles.summaryHeaderRow}>
              <SacredFlameEmblem size={16} />
              <Text style={[styles.summaryHeaderLabel, { color: textSub }]}>
                {t('progress.todaysChants')}
              </Text>
            </View>
            <View style={styles.summaryValueRow}>
              <Text style={[styles.summaryMainValue, { fontFamily: titleFont, color: textMain }]}>
                {stats.todayChants.toLocaleString()}
              </Text>
              <Pressable onPress={handleOpenTargetEditor} hitSlop={6} style={styles.targetEditPill}>
                <Text style={[styles.summaryTargetText, { color: textDim }]}>
                  / {stats.todayTarget.toLocaleString()}
                </Text>
                <Pencil size={11} color={Colors.primary} strokeWidth={2} />
              </Pressable>
            </View>
            <View style={styles.malasDoneRow}>
              <CheckCircle2 size={13} color={Colors.primary} strokeWidth={2} />
              <Text style={styles.malasDoneText}>
                {t('progress.malasCompleteToday', { count: stats.completedMalasToday })}
              </Text>
            </View>
          </View>

          <View style={[styles.verticalDivider, { backgroundColor: borderCol }]} />

          {/* Right: Current Streak */}
          <View style={[styles.summaryHalf, { paddingLeft: Spacing.md }]}>
            <View style={styles.summaryHeaderRow}>
              <Sun size={16} color={Colors.goldDark} strokeWidth={2.1} />
              <Text style={[styles.summaryHeaderLabel, { color: textSub }]}>
                {t('progress.currentStreak')}
              </Text>
            </View>
            <View style={styles.summaryValueRow}>
              <Text style={[styles.summaryMainValue, { fontFamily: titleFont, color: textMain }]}>
                {stats.currentStreakDays}
              </Text>
              <Text style={[styles.summaryTargetText, { color: textDim }]}>
                {t('progress.days')}
              </Text>
            </View>
            <Text style={styles.streakStatusText}>
              {stats.currentStreakDays > 0
                ? t('progress.dailyPracticeKept')
                : t('progress.beginToday')}
            </Text>
          </View>
        </View>

        {/* 7-Day Activity Bar Chart */}
        <View style={[styles.chartCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
          <View style={styles.chartHeader}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={[styles.chartTitle, { fontFamily: titleFont, color: textMain }]}>
                {t('progress.thisWeeksChanting')}
              </Text>
              <Pressable onPress={handleOpenTargetEditor} hitSlop={4}>
                <Text style={[styles.chartSubtitle, { color: textSub }]}>
                  Total: {weeklyTotal.toLocaleString()} •{' '}
                  {t('progress.dailyTarget', { target: stats.todayTarget.toLocaleString() })} •{' '}
                  <Text style={{ color: Colors.primary, fontWeight: '600' }}>
                    {t('progress.editGoal')}
                  </Text>
                </Text>
              </Pressable>
            </View>
            <View style={[styles.avgBadge, { backgroundColor: warmBg, borderColor: borderCol }]}>
              <Text style={styles.avgBadgeText}>
                {t('progress.avgPerDay', { avg: avgChantsPerDay.toLocaleString() })}
              </Text>
            </View>
          </View>

          {/* Visual Bars Plot Area + X-Axis Labels */}
          {(() => {
            const todayIdx = (() => {
              const d = new Date().getDay();
              return d === 0 ? 6 : d - 1;
            })();

            return (
              <>
                <View style={[styles.barsContainer, { borderBottomColor: borderCol }]}>
                  <View
                    pointerEvents="none"
                    style={[styles.targetDashedLine, { bottom: targetLineBottom }]}
                  />

                  <View style={styles.barsRow}>
                    {stats.weeklyRecords.map((record, idx) => {
                      const isTargetExceeded = record.count >= stats.todayTarget;
                      const isPeak = Boolean(record.isPeak && record.count > 0);
                      const isToday = idx === todayIdx;
                      const barHeight =
                        record.count <= 0
                          ? 10
                          : Math.min(
                              PLOT_HEIGHT,
                              Math.max(20, Math.round((record.count / maxWeeklyCount) * PLOT_HEIGHT))
                            );

                      return (
                        <Pressable
                          key={idx}
                          onPress={() => setSelectedDayIdx(selectedDayIdx === idx ? null : idx)}
                          style={styles.barCol}
                        >
                          <View style={styles.barCountRow}>
                            {isPeak && (
                              <Star
                                size={9}
                                color={Colors.primary}
                                fill={Colors.primary}
                                strokeWidth={1.8}
                              />
                            )}
                            <Text
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.72}
                              style={[
                                styles.barCountLabel,
                                { color: textDim },
                                isPeak && styles.barCountLabelPeak,
                                isTargetExceeded && !isPeak && styles.barCountLabelExceeded,
                              ]}
                            >
                              {formatChartCount(record.count)}
                            </Text>
                          </View>

                          <View
                            style={[
                              styles.barPill,
                              { height: barHeight, backgroundColor: barInactive },
                              isPeak && styles.barPillPeak,
                              isTargetExceeded && !isPeak && styles.barPillExceeded,
                              isToday && styles.barPillToday,
                            ]}
                          >
                            <View
                              style={[
                                styles.barPillTopCap,
                                isTargetExceeded && styles.barPillTopCapActive,
                              ]}
                            />
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.daysAxisRow}>
                  {stats.weeklyRecords.map((record, idx) => {
                    const isPeak = Boolean(record.isPeak && record.count > 0);
                    const isToday = idx === todayIdx;
                    return (
                      <Pressable
                        key={idx}
                        onPress={() => setSelectedDayIdx(selectedDayIdx === idx ? null : idx)}
                        style={styles.dayAxisCell}
                      >
                        <Text
                          style={[
                            styles.barDayText,
                            { color: textSub },
                            isToday && styles.barDayTextToday,
                            isPeak && styles.barDayTextPeak,
                          ]}
                        >
                          {record.day}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            );
          })()}

          {selectedDayIdx !== null && (
            <View style={[styles.tooltipBox, { backgroundColor: warmBg, borderColor: borderCol }]}>
              <Text style={[styles.tooltipText, { color: accentText }]}>
                <Text style={{ fontWeight: '700' }}>
                  {stats.weeklyRecords[selectedDayIdx].dayName}:
                </Text>{' '}
                {stats.weeklyRecords[selectedDayIdx].count.toLocaleString()} chants recited (
                {Math.floor(stats.weeklyRecords[selectedDayIdx].count / (preferences.malaSize || 108))}{' '}
                Malas)
              </Text>
            </View>
          )}

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
              <Text style={[styles.legendText, { color: textDim }]}>Target Exceeded</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: barInactive }]} />
              <Text style={[styles.legendText, { color: textDim }]}>Reflective Pace</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={styles.legendDashedLine} />
              <Text style={[styles.legendText, { color: textDim }]}>
                Goal ({stats.todayTarget.toLocaleString()})
              </Text>
            </View>
          </View>
        </View>

        {/* Active Sankalpa Goal Card */}
        <View style={[styles.sankalpaCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
          <View style={styles.sankalpaCardHeader}>
            <View style={{ flex: 1, paddingRight: Spacing.sm }}>
              <View style={styles.sankalpaLabelRow}>
                <Flag size={13} color={Colors.primary} strokeWidth={2} />
                <Text style={[styles.sankalpaLabel, { color: textDim }]}>
                  {t('progress.activeSankalpa')}
                </Text>
              </View>
              <Text style={[styles.sankalpaTitle, { fontFamily: titleFont, color: textMain }]}>
                {hasSankalpaGoal ? stats.activeSankalpaTitle : t('progress.noSankalpaTitle')}
              </Text>
            </View>
            {hasSankalpaGoal ? (
              <Pressable onPress={handleOpenSankalpaEditor} style={styles.percentBadge}>
                <Text style={styles.percentBadgeText}>
                  {sankalpaPercent}% • {t('progress.editGoal')}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {hasSankalpaGoal ? (
            <>
              <View style={styles.sankalpaCountsRow}>
                <Text
                  style={[styles.sankalpaProgressNum, { fontFamily: titleFont, color: textMain }]}
                >
                  {stats.activeSankalpaProgress.toLocaleString()}
                </Text>
                <Text style={[styles.sankalpaGoalNum, { color: textSub }]}>
                  Goal: {stats.activeSankalpaGoal.toLocaleString()}
                </Text>
              </View>

              <View style={[styles.sankalpaTrack, { backgroundColor: barInactive }]}>
                <View
                  style={[
                    styles.sankalpaFill,
                    { width: `${Math.min(100, parseFloat(sankalpaPercent))}%` },
                  ]}
                >
                  <View style={styles.sankalpaTip} />
                </View>
              </View>

              <View
                style={[styles.estimateBadge, { backgroundColor: warmBg, borderColor: borderCol }]}
              >
                <Calendar size={16} color={Colors.primary} strokeWidth={1.9} />
                <Text style={[styles.estimateText, { color: textSub }]}>
                  {remainingChants === 0 ? (
                    <Text style={{ fontWeight: '700', color: textMain }}>
                      Sankalpa fulfilled! Set a new vow anytime.
                    </Text>
                  ) : (
                    <>
                      <Text style={{ fontWeight: '700', color: textMain }}>
                        Estimated Completion:
                      </Text>{' '}
                      {estimatedCompletionDate} ({daysToFinish} days at{' '}
                      {paceForEstimate.toLocaleString()}/day)
                    </>
                  )}
                </Text>
              </View>
            </>
          ) : (
            <View style={{ marginTop: Spacing.sm, gap: Spacing.sm }}>
              <Text style={[styles.sankalpaGoalNum, { color: textSub }]}>
                {t('progress.noSankalpaHint')}
              </Text>
              <Pressable
                onPress={handleOpenSankalpaEditor}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <LinearGradient
                  colors={[...Gradients.saffronButton]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.setSankalpaBtn}
                >
                  <Flag size={15} color="#FFFFFF" strokeWidth={2} />
                  <Text style={styles.setSankalpaBtnText}>{t('progress.setSankalpa')}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}
        </View>

        {/* Daily Reminder Quick Card (Notification Bar + In-App) */}
        <Pressable
          onPress={() => setShowReminderModal(true)}
          style={({ pressed }) => [
            styles.reminderCard,
            { backgroundColor: cardBg, borderColor: borderCol },
            pressed && styles.pressed,
          ]}
        >
          <View style={[styles.reminderIconWrap, { backgroundColor: warmBg, borderColor: borderCol }]}>
            <AlarmClock size={20} color={Colors.primary} strokeWidth={1.9} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.reminderTitle, { color: textMain }]}>
              {t('settings.dailyReminder', 'Daily Sadhana Reminder')}
            </Text>
            <Text style={[styles.reminderSub, { color: textSub }]}>
              {preferences.dailyReminderEnabled
                ? `Active at ${preferences.dailyReminderTime} • Tap to customize or test`
                : 'Off • Tap to set a custom reminder time'}
            </Text>
          </View>
          <View
            style={[
              styles.reminderPill,
              preferences.dailyReminderEnabled ? styles.reminderPillOn : { backgroundColor: warmBg },
            ]}
          >
            <Text
              style={[
                styles.reminderPillText,
                { color: preferences.dailyReminderEnabled ? '#FFFFFF' : textSub },
              ]}
            >
              {preferences.dailyReminderEnabled ? 'ON' : 'OFF'}
            </Text>
          </View>
        </Pressable>

        {/* Lifetime Sadhana Milestone Card */}
        <View style={[styles.lifetimeCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
          <View>
            <View style={styles.lifetimeHeaderRow}>
              <Award size={15} color={Colors.goldDark} strokeWidth={2} />
              <Text style={[styles.lifetimeLabel, { color: textDim }]}>
                {t('progress.lifetimeSadhana')}
              </Text>
            </View>
            <Text style={[styles.lifetimeMainValue, { fontFamily: titleFont, color: textMain }]}>
              {stats.lifetimeChants.toLocaleString()} Chants
            </Text>
            <Text style={[styles.lifetimeSubtext, { color: textSub }]}>
              Equal to{' '}
              <Text style={{ fontWeight: '700', color: accentText }}>
                {t('progress.consecratedMalas', { count: stats.lifetimeMalas })}
              </Text>{' '}
              consecrated
            </Text>
          </View>

          <View
            style={[styles.lifetimeCircle, { backgroundColor: warmBg, borderColor: Colors.borderGold }]}
          >
            <InfinityIcon size={22} color={Colors.primary} strokeWidth={2} />
          </View>
        </View>
      </ScrollView>

      {/* Daily Target Editor Modal */}
      <Modal
        visible={showTargetModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTargetModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.sankalpaModalCard,
              { backgroundColor: cardBg, borderColor: borderCol },
            ]}
          >
            <Text style={[styles.sankalpaModalTitle, { fontFamily: titleFont, color: textMain }]}>
              {t('progress.editTargetTitle', 'Daily Chant Target')}
            </Text>
            <Text style={[styles.sankalpaModalLabel, { color: textSub }]}>
              {t('progress.editTargetDesc', 'Set your daily japa count goal (e.g. 108, 500, or 1080).')}
            </Text>
            <View style={styles.presetRow}>
              {[108, 324, 500, 1080].map((val) => (
                <Pressable
                  key={val}
                  onPress={() => setDailyTargetInput(String(val))}
                  style={[
                    styles.presetPill,
                    { backgroundColor: warmBg, borderColor: borderCol },
                    dailyTargetInput === String(val) && styles.presetPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetPillText,
                      { color: textSub },
                      dailyTargetInput === String(val) && styles.presetPillTextActive,
                    ]}
                  >
                    {val}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              style={[
                styles.sankalpaModalInput,
                { backgroundColor: warmBg, borderColor: borderCol, color: textBody },
              ]}
              keyboardType="number-pad"
              value={dailyTargetInput}
              onChangeText={setDailyTargetInput}
              maxLength={6}
            />
            <View style={styles.modalBtnRow}>
              <Pressable onPress={() => setShowTargetModal(false)} style={styles.modalCancelBtn}>
                <Text style={[styles.modalCancelText, { color: textSub }]}>
                  {t('progress.cancel', 'Cancel')}
                </Text>
              </Pressable>
              <Pressable onPress={handleSaveDailyTarget} style={styles.modalSaveBtn}>
                <Text style={styles.modalSaveText}>{t('progress.save', 'Save')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Sankalpa Goal Modal */}
      <Modal
        visible={showSankalpaModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSankalpaModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.sankalpaModalCard,
              { backgroundColor: cardBg, borderColor: borderCol },
            ]}
          >
            <Text style={[styles.sankalpaModalTitle, { fontFamily: titleFont, color: textMain }]}>
              {t('progress.setSankalpa')}
            </Text>
            <Text style={[styles.sankalpaModalLabel, { color: textSub }]}>
              Sankalpa Intention
            </Text>
            <TextInput
              style={[
                styles.sankalpaModalInput,
                { backgroundColor: warmBg, borderColor: borderCol, color: textBody },
              ]}
              value={sankalpaTitleInput}
              onChangeText={setSankalpaTitleInput}
              placeholder="e.g. 1 Lakh Chants for Peace"
              placeholderTextColor={textDim}
            />
            <Text style={[styles.sankalpaModalLabel, { color: textSub }]}>Target Chants</Text>
            <View style={styles.presetRow}>
              {[10000, 50000, 100000].map((val) => (
                <Pressable
                  key={val}
                  onPress={() => setSankalpaGoalInput(String(val))}
                  style={[
                    styles.presetPill,
                    { backgroundColor: warmBg, borderColor: borderCol },
                    sankalpaGoalInput === String(val) && styles.presetPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetPillText,
                      { color: textSub },
                      sankalpaGoalInput === String(val) && styles.presetPillTextActive,
                    ]}
                  >
                    {val === 100000 ? '1 Lakh' : val.toLocaleString()}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              style={[
                styles.sankalpaModalInput,
                { backgroundColor: warmBg, borderColor: borderCol, color: textBody },
              ]}
              keyboardType="number-pad"
              value={sankalpaGoalInput}
              onChangeText={setSankalpaGoalInput}
              maxLength={8}
            />

            {hasSankalpaGoal && stats.activeSankalpaProgress > 0 ? (
              <Pressable
                onPress={() => setResetSankalpaProgress((prev) => !prev)}
                style={styles.resetProgressRow}
              >
                {resetSankalpaProgress ? (
                  <CheckSquare size={18} color={Colors.primary} strokeWidth={2} />
                ) : (
                  <Square size={18} color={Colors.primary} strokeWidth={2} />
                )}
                <Text style={[styles.resetProgressText, { color: textSub }]}>
                  Start fresh (reset Sankalpa progress to 0)
                </Text>
              </Pressable>
            ) : null}

            <View style={styles.modalBtnRow}>
              <Pressable
                onPress={() => setShowSankalpaModal(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={[styles.modalCancelText, { color: textSub }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSaveSankalpa} style={styles.modalSaveBtn}>
                <Text style={styles.modalSaveText}>Save Vow</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Reminder Time Modal */}
      <ReminderTimeModal
        visible={showReminderModal}
        onClose={() => setShowReminderModal(false)}
      />

      {/* Google Login Modal */}
      <AccountChoiceModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  topBarSubtitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  guestWarningCard: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.md,
    ...Shadows.subtle,
  },
  guestWarningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  guestWarningTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  guestWarningText: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  summaryCard: {
    flexDirection: 'row',
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    ...Shadows.diya,
  },
  summaryHalf: {
    flex: 1,
  },
  verticalDivider: {
    width: 1,
    marginVertical: 2,
  },
  summaryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  summaryHeaderLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  summaryValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  summaryMainValue: {
    fontSize: 27,
    fontWeight: '700',
  },
  targetEditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  summaryTargetText: {
    fontFamily: Typography.fontSans,
    fontSize: 12.5,
  },
  malasDoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  malasDoneText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
    color: Colors.goldDark,
  },
  streakStatusText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
    color: Colors.primary,
    marginTop: 4,
  },
  chartCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    ...Shadows.diya,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  chartTitle: {
    fontSize: 16.5,
    fontWeight: '600',
  },
  chartSubtitle: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    marginTop: 1,
  },
  avgBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  avgBadgeText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10.5,
    color: Colors.goldDark,
  },
  barsContainer: {
    height: 148,
    justifyContent: 'flex-end',
    position: 'relative',
    borderBottomWidth: 1,
    overflow: 'hidden',
  },
  targetDashedLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: 'rgba(185, 142, 52, 0.48)',
    zIndex: 1,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 10,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  barCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    height: 18,
    marginBottom: 4,
    maxWidth: '100%',
  },
  barCountLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 9.5,
    flexShrink: 1,
  },
  barCountLabelPeak: {
    color: Colors.primary,
    fontWeight: '700',
  },
  barCountLabelExceeded: {
    color: Colors.primary,
  },
  barPill: {
    width: 24,
    borderTopLeftRadius: Radii.sm,
    borderTopRightRadius: Radii.sm,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    position: 'relative',
  },
  barPillExceeded: {
    backgroundColor: Colors.primary,
  },
  barPillPeak: {
    backgroundColor: Colors.primary,
    borderWidth: 1.5,
    borderColor: Colors.primaryLight,
  },
  barPillToday: {
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  barPillTopCap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(185, 142, 52, 0.35)',
    borderTopLeftRadius: Radii.sm,
    borderTopRightRadius: Radii.sm,
  },
  barPillTopCapActive: {
    backgroundColor: Colors.goldPale,
  },
  daysAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  dayAxisCell: {
    flex: 1,
    alignItems: 'center',
  },
  barDayText: {
    fontFamily: Typography.fontSans,
    fontSize: 10,
  },
  barDayTextToday: {
    color: Colors.primary,
    fontWeight: '700',
  },
  barDayTextPeak: {
    color: Colors.primary,
    fontWeight: '700',
  },
  tooltipBox: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  tooltipText: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    textAlign: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginTop: Spacing.md,
    paddingTop: Spacing.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendDashedLine: {
    width: 14,
    borderBottomWidth: 1.5,
    borderStyle: 'dashed',
    borderBottomColor: 'rgba(185, 142, 52, 0.75)',
  },
  legendText: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
  },
  sankalpaCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    ...Shadows.diya,
  },
  sankalpaCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sankalpaLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  sankalpaLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  sankalpaTitle: {
    fontSize: 17.5,
    fontWeight: '600',
  },
  percentBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radii.full,
    backgroundColor: Colors.primaryLight,
  },
  percentBadgeText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  sankalpaCountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: Spacing.md,
  },
  sankalpaProgressNum: {
    fontSize: 22,
    fontWeight: '700',
  },
  sankalpaGoalNum: {
    fontFamily: Typography.fontSans,
    fontSize: 12,
  },
  sankalpaTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    overflow: 'hidden',
  },
  sankalpaFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
    position: 'relative',
  },
  sankalpaTip: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: Colors.goldPale,
  },
  estimateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  estimateText: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
    flex: 1,
    lineHeight: 16,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    borderWidth: 1,
    ...Shadows.subtle,
  },
  reminderIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reminderTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13.5,
    fontWeight: '600',
  },
  reminderSub: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
    marginTop: 1,
  },
  reminderPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  reminderPillOn: {
    backgroundColor: Colors.primary,
  },
  reminderPillText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10.5,
    fontWeight: '700',
  },
  lifetimeCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...Shadows.diya,
  },
  lifetimeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  lifetimeLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  lifetimeMainValue: {
    fontSize: 21,
    fontWeight: '700',
    marginTop: 2,
  },
  lifetimeSubtext: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
    marginTop: 2,
  },
  lifetimeCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  setSankalpaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radii.md,
    paddingVertical: 11,
    ...Shadows.saffronGlow,
  },
  setSankalpaBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 12, 8, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  sankalpaModalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.sm,
    ...Shadows.diya,
  },
  sankalpaModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  sankalpaModalLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
  },
  sankalpaModalInput: {
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    fontFamily: Typography.fontSans,
    fontSize: 14,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
  },
  presetPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  presetPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  presetPillText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
  },
  presetPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  resetProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  resetProgressText: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: Spacing.xs,
  },
  modalCancelBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  modalCancelText: {
    fontFamily: Typography.fontSans,
    fontSize: 13,
  },
  modalSaveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },
  modalSaveText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
