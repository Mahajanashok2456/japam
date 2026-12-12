import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlarmClock,
  AlertTriangle,
  ArrowLeft,
  Globe,
  HelpCircle,
  LogIn,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  SunMedium,
  Trash2,
  User,
  Vibrate,
  Volume2,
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
import { audioService } from '../../services/audioService';
import { hapticService } from '../../services/hapticService';
import { ConsentModal } from '../../components/common/ConsentModal';
import { AccountChoiceModal } from '../../components/common/AccountChoiceModal';
import { ReminderTimeModal } from '../../components/common/ReminderTimeModal';
import {
  BrassBellEmblem,
  MalaBeadsIcon,
  SacredLotusIcon,
} from '../../components/common/SacredIcons';
import { MalaSize, ChimeSound, Language } from '../../types';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const {
    preferences,
    stats,
    updatePreferences,
    updateConsent,
    signOutToGuest,
    deleteAccountAndData,
    isDarkTheme,
    toggleEyesClosed,
    setAppTourVisible,
  } = useSadhana();

  const [syncMessage, setSyncMessage] = useState<string>('');
  const [hapticMessage, setHapticMessage] = useState<string>('');
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [showReminderModal, setShowReminderModal] = useState<boolean>(false);
  const [showConsentModal, setShowConsentModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string>('');
  const [customBeadInput, setCustomBeadInput] = useState<string>('21');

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

  const isGuest = preferences.authProvider === 'guest';

  const handleMalaSizeChange = (size: MalaSize) => {
    updatePreferences({ malaSize: size });
  };

  const handleSaveCustomMala = () => {
    const num = parseInt(customBeadInput, 10);
    if (!isNaN(num) && num > 0) {
      updatePreferences({ malaSize: num as MalaSize });
      setShowCustomModal(false);
    }
  };

  const handleTestBell = async () => {
    await audioService.playTempleBell(true, 'bell');
  };

  const handleTestVibration = async () => {
    const ok = await hapticService.triggerTestVibration();
    setHapticMessage(
      ok
        ? 'Vibration triggered! If you did not feel it, check device Touch Feedback / Battery Saver.'
        : 'Vibration is only available on mobile devices.'
    );
    setTimeout(() => setHapticMessage(''), 4000);
  };

  const handleConfirmDeleteAccount = async () => {
    setDeleteError('');
    setIsDeletingAccount(true);
    const res = await deleteAccountAndData();
    setIsDeletingAccount(false);

    if (!res.success) {
      setDeleteError(res.message || 'Could not delete account data right now.');
      return;
    }

    setShowDeleteModal(false);
    setSyncMessage(res.message || 'Account and local data deleted.');
    setTimeout(() => setSyncMessage(''), 5000);
  };

  const activeChime: ChimeSound = preferences.chimeSound === 'silent' ? 'silent' : 'bell';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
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
          <View style={styles.omTitleRow}>
            <SacredLotusIcon size={17} color={Colors.primary} focused />
            <Text style={[styles.topBarTitle, { fontFamily: titleFont, color: accentText }]}>
              {t('settings.title')}
            </Text>
          </View>
          <Text style={[styles.topBarSubtitle, { color: textDim }]}>
            {t('settings.preferences')}
          </Text>
        </View>

        <Pressable
          onPress={() => setAppTourVisible(true)}
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          hitSlop={8}
        >
          <HelpCircle size={20} color={accentText} strokeWidth={1.9} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Devotee Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
          <View style={styles.profileTopRow}>
            {!isGuest && preferences.authAvatarUrl ? (
              <Image
                source={{ uri: preferences.authAvatarUrl }}
                style={styles.profileAvatarImg}
              />
            ) : (
              <View
                style={[
                  styles.profileAvatarFallback,
                  { backgroundColor: warmBg, borderColor: Colors.borderGold },
                ]}
              >
                {isGuest ? (
                  <User size={22} color={accentText} strokeWidth={1.9} />
                ) : (
                  <Text style={[styles.profileInitial, { color: accentText }]}>
                    {(preferences.authName || preferences.authEmail || 'G')
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </Text>
                )}
              </View>
            )}

            <View style={{ flex: 1 }}>
              <View style={styles.profileNameRow}>
                <Text
                  numberOfLines={1}
                  style={[styles.profileName, { fontFamily: titleFont, color: textMain }]}
                >
                  {isGuest
                    ? 'Guest Profile'
                    : preferences.authName?.trim() ||
                      preferences.authEmail?.split('@')[0] ||
                      'Devotee'}
                </Text>
                {isGuest ? (
                  <View
                    style={[
                      styles.profileRoleBadge,
                      {
                        backgroundColor: isDarkTheme ? '#2B1B11' : '#FFF1E6',
                        borderColor: 'rgba(220, 107, 25, 0.45)',
                      },
                    ]}
                  >
                    <Text style={[styles.profileRoleText, { color: Colors.primary }]}>
                      Temporary
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text numberOfLines={1} style={[styles.profileEmail, { color: textSub }]}>
                {isGuest
                  ? 'Local device storage only — sign in to save permanently'
                  : preferences.authEmail || 'Google Cloud Linked'}
              </Text>

              <Text style={[styles.profileIdLabel, { color: accentText }]}>
                Sanctuary ID: {preferences.userId || '...'}
              </Text>
            </View>
          </View>

          {/* Profile Lifetime Stats Strip */}
          <View style={[styles.profileStatsRow, { backgroundColor: warmBg, borderColor: borderCol }]}>
            <View style={styles.profileStatItem}>
              <Text style={[styles.profileStatValue, { fontFamily: titleFont, color: textMain }]}>
                {stats.lifetimeChants.toLocaleString()}
              </Text>
              <Text style={[styles.profileStatLabel, { color: textSub }]}>Lifetime Chants</Text>
            </View>
            <View style={[styles.profileStatDivider, { backgroundColor: borderCol }]} />
            <View style={styles.profileStatItem}>
              <Text style={[styles.profileStatValue, { fontFamily: titleFont, color: textMain }]}>
                {stats.lifetimeMalas.toLocaleString()}
              </Text>
              <Text style={[styles.profileStatLabel, { color: textSub }]}>Malas</Text>
            </View>
            <View style={[styles.profileStatDivider, { backgroundColor: borderCol }]} />
            <View style={styles.profileStatItem}>
              <Text style={[styles.profileStatValue, { fontFamily: titleFont, color: textMain }]}>
                {stats.currentStreakDays}d
              </Text>
              <Text style={[styles.profileStatLabel, { color: textSub }]}>Streak</Text>
            </View>
          </View>

          {isGuest ? (
            <>
              <View
                style={[
                  styles.guestWarningBox,
                  {
                    backgroundColor: isDarkTheme ? '#2B1B11' : '#FFF1E6',
                    borderColor: 'rgba(220, 107, 25, 0.4)',
                  },
                ]}
              >
                <AlertTriangle size={16} color={Colors.primary} strokeWidth={2} />
                <Text style={[styles.guestWarningText, { color: textSub }]}>
                  Guest data is saved temporarily on this device only and will be lost if you
                  uninstall the app. Sign in with Google to save permanently.
                </Text>
              </View>

              <Pressable
                onPress={() => setShowAuthModal(true)}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <LinearGradient
                  colors={[...Gradients.saffronButton]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.exportBtn}
                >
                  <LogIn size={16} color="#FFFFFF" strokeWidth={2.1} />
                  <Text style={styles.exportBtnText}>Sign In with Google</Text>
                </LinearGradient>
              </Pressable>
            </>
          ) : (
            <Pressable
              onPress={async () => {
                await signOutToGuest();
                setSyncMessage('Switched to Guest Mode (local device cache preserved).');
                setTimeout(() => setSyncMessage(''), 4000);
              }}
              style={({ pressed }) => [
                styles.secondaryBtn,
                { backgroundColor: warmBg, borderColor: borderCol },
                pressed && styles.pressed,
              ]}
            >
              <LogOut size={15} color={accentText} strokeWidth={2} />
              <Text style={[styles.secondaryBtnText, { color: accentText }]}>Sign Out</Text>
            </Pressable>
          )}

          {syncMessage ? (
            <Text style={[styles.exportStatusText, { color: accentText }]}>{syncMessage}</Text>
          ) : null}
        </View>

        {/* Section 1: Sacred Chanting Preferences */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeaderRow}>
            <MalaBeadsIcon size={18} color={accentText} />
            <Text style={[styles.sectionHeading, { fontFamily: titleFont, color: textMain }]}>
              {t('settings.sacredChanting')}
            </Text>
          </View>

          <View style={[styles.cardContainer, { backgroundColor: cardBg, borderColor: borderCol }]}>
            {/* Mala Size */}
            <View style={styles.cardBlock}>
              <View style={styles.rowBetween}>
                <Text style={[styles.cardLabel, { color: textBody }]}>
                  {t('settings.malaSize')}{' '}
                  <Text style={[styles.cardLabelSub, { color: accentText }]}>(Beads per round)</Text>
                </Text>
                <Text style={[styles.currentMalaBadge, { color: accentText }]}>
                  {preferences.malaSize} Beads
                </Text>
              </View>

              <View style={[styles.segmentGrid, { backgroundColor: warmBg, borderColor: borderCol }]}>
                {[
                  { size: 108, label: t('settings.fullMala', 'Full Mala') },
                  { size: 54, label: t('settings.halfMala', 'Half Mala') },
                  { size: 27, label: t('settings.quarterMala', 'Quarter') },
                ].map((opt) => {
                  const selected = preferences.malaSize === opt.size;
                  return (
                    <Pressable
                      key={opt.size}
                      onPress={() => handleMalaSizeChange(opt.size as MalaSize)}
                      style={[
                        styles.segmentOption,
                        selected && styles.segmentOptionSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentNum,
                          { color: textBody },
                          selected && styles.segmentTextSelected,
                        ]}
                      >
                        {opt.size}
                      </Text>
                      <Text
                        style={[
                          styles.segmentSub,
                          { color: textSub },
                          selected && styles.segmentTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}

                <Pressable
                  onPress={() => setShowCustomModal(true)}
                  style={[
                    styles.segmentOption,
                    ![108, 54, 27].includes(preferences.malaSize) && styles.segmentOptionSelected,
                  ]}
                >
                  <SlidersHorizontal
                    size={14}
                    color={
                      ![108, 54, 27].includes(preferences.malaSize) ? '#FFFFFF' : textSub
                    }
                    strokeWidth={2}
                  />
                  <Text
                    style={[
                      styles.segmentSub,
                      { color: textSub, marginTop: 2 },
                      ![108, 54, 27].includes(preferences.malaSize) && styles.segmentTextSelected,
                    ]}
                  >
                    {![108, 54, 27].includes(preferences.malaSize)
                      ? `${preferences.malaSize}`
                      : t('settings.customMala', 'Custom')}
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.malaExplainer, { color: textDim }]}>
                Traditional 108 beads represents cosmic wholeness and sacred breath cycles.
              </Text>
            </View>

            <View style={[styles.cardDivider, { backgroundColor: borderCol }]} />

            {/* Daily Sadhana Reminder */}
            <View style={styles.cardBlock}>
              <View style={styles.rowBetween}>
                <View style={styles.reminderLeft}>
                  <View
                    style={[styles.reminderIconBox, { backgroundColor: warmBg, borderColor: borderCol }]}
                  >
                    <AlarmClock size={19} color={Colors.primary} strokeWidth={1.9} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.reminderTitle, { color: textBody }]}>
                      {t('settings.dailyReminder')}
                    </Text>
                    <Pressable onPress={() => setShowReminderModal(true)} style={styles.muhurtaRow}>
                      <SunMedium size={13} color={Colors.primary} strokeWidth={2} />
                      <Text style={[styles.muhurtaText, { color: accentText }]}>
                        {preferences.dailyReminderTime} • Tap to set custom time
                      </Text>
                    </Pressable>
                    <Text style={[styles.muhurtaSub, { color: textDim }]}>
                      Alerts in your Android notification bar and in-app when it is time to chant.
                    </Text>
                  </View>
                </View>

                <Switch
                  value={preferences.dailyReminderEnabled}
                  onValueChange={(val) => updatePreferences({ dailyReminderEnabled: val })}
                  trackColor={{ false: '#E4D8C4', true: Colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>
        </View>

        {/* Section 2: Sensory, Sound, Vibration & Unified Dark Mode */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeaderRow}>
            <Volume2 size={17} color={accentText} strokeWidth={2} />
            <Text style={[styles.sectionHeading, { fontFamily: titleFont, color: textMain }]}>
              {t('settings.sensoryFeedback')}
            </Text>
          </View>

          <View style={[styles.cardContainer, { backgroundColor: cardBg, borderColor: borderCol }]}>
            {/* Sound: Temple Bell & Silent only */}
            <View style={styles.cardBlock}>
              <View style={styles.rowBetween}>
                <Text style={[styles.cardLabel, { color: textBody }]}>{t('settings.bellChime')}</Text>
                <Pressable onPress={handleTestBell} hitSlop={6} style={styles.testBellRow}>
                  <BrassBellEmblem size={15} />
                  <Text style={[styles.testBellLink, { color: accentText }]}>
                    Test Temple Bell
                  </Text>
                </Pressable>
              </View>

              <View style={styles.chimesRow}>
                {[
                  { id: 'bell' as ChimeSound, label: 'Temple Bell' },
                  { id: 'silent' as ChimeSound, label: 'Silent' },
                ].map((item) => {
                  const isSelected = activeChime === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() =>
                        updatePreferences({
                          chimeSound: item.id,
                          soundEnabled: item.id !== 'silent',
                        })
                      }
                      style={[
                        styles.chimePill,
                        { flex: 1, backgroundColor: warmBg, borderColor: borderCol },
                        isSelected && styles.chimePillSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chimePillText,
                          { color: textSub, textAlign: 'center' },
                          isSelected && styles.chimePillTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.cardDivider, { backgroundColor: borderCol }]} />

            {/* Tactile Vibration Feedback + Test Button */}
            <View style={styles.cardBlock}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: Spacing.sm }}>
                  <Text style={[styles.cardLabel, { color: textBody }]}>
                    {t('settings.tactileFeedback')}
                  </Text>
                  <Text style={[styles.malaExplainer, { color: textDim }]}>
                    Physical pulse confirming each counted bead.
                  </Text>
                </View>
                <Switch
                  value={preferences.tactilePulseEnabled}
                  onValueChange={(val) => {
                    updatePreferences({ tactilePulseEnabled: val });
                    if (val) hapticService.triggerBeadTap(true);
                  }}
                  trackColor={{ false: '#E4D8C4', true: Colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <Pressable
                onPress={handleTestVibration}
                style={({ pressed }) => [
                  styles.testVibrationBtn,
                  { backgroundColor: warmBg, borderColor: borderCol },
                  pressed && styles.pressed,
                ]}
              >
                <Vibrate size={16} color={accentText} strokeWidth={1.9} />
                <Text style={[styles.testVibrationText, { color: accentText }]}>
                  Test Vibration
                </Text>
              </Pressable>
              {hapticMessage ? (
                <Text style={[styles.malaExplainer, { color: accentText }]}>{hapticMessage}</Text>
              ) : null}
            </View>

            <View style={[styles.cardDivider, { backgroundColor: borderCol }]} />

            {/* Unified Dark Mode (Eyes-Closed Sanctuary) */}
            <View style={styles.cardBlock}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: Spacing.sm }}>
                  <Text style={[styles.cardLabel, { color: textBody }]}>
                    Dark Mode (Eyes-Closed Sanctuary)
                  </Text>
                  <Text style={[styles.malaExplainer, { color: textDim }]}>
                    Low-glare dark sanctuary theme across all screens for peaceful chanting.
                  </Text>
                </View>
                <Switch
                  value={isDarkTheme}
                  onValueChange={toggleEyesClosed}
                  trackColor={{ false: '#E4D8C4', true: Colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>
        </View>

        {/* Section 3: Sacred Language Selection */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeaderRow}>
            <Globe size={17} color={accentText} strokeWidth={2} />
            <Text style={[styles.sectionHeading, { fontFamily: titleFont, color: textMain }]}>
              {t('settings.language')}
            </Text>
          </View>

          <View style={[styles.cardContainer, { backgroundColor: cardBg, borderColor: borderCol }]}>
            <View style={styles.langGrid}>
              {[
                { id: 'te' as Language, title: 'తెలుగు', sub: 'Telugu' },
                { id: 'hi' as Language, title: 'हिन्दी', sub: 'Hindi / Sanskrit' },
                { id: 'en' as Language, title: 'English', sub: 'Transliteration' },
              ].map((item) => {
                const isSelected = preferences.language === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => updatePreferences({ language: item.id })}
                    style={[
                      styles.langCard,
                      { backgroundColor: warmBg, borderColor: borderCol },
                      isSelected && styles.langCardSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.langTitle,
                        { color: textMain },
                        isSelected && styles.langTitleSelected,
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.langSub,
                        { color: textDim },
                        isSelected && styles.langSubSelected,
                      ]}
                    >
                      {item.sub}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Section 4: Privacy & Data Consent */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeaderRow}>
            <ShieldCheck size={17} color={accentText} strokeWidth={2} />
            <Text style={[styles.sectionHeading, { fontFamily: titleFont, color: textMain }]}>
              {t('settings.privacyConsentTitle', 'Privacy & Data Consent')}
            </Text>
          </View>

          <View style={[styles.cardContainer, { backgroundColor: cardBg, borderColor: borderCol }]}>
            <View style={styles.cardBlock}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: Spacing.sm }}>
                  <Text style={[styles.cardLabel, { color: textBody }]}>
                    MongoDB Cloud Backup Consent
                  </Text>
                  <Text style={[styles.malaExplainer, { color: textDim }]}>
                    Sync your Japa counts, streaks &amp; mantras to cloud under your Unique ID.
                  </Text>
                </View>
                <Switch
                  value={preferences.consent.cloudSyncConsent}
                  onValueChange={(val) => updateConsent({ cloudSyncConsent: val })}
                  trackColor={{ false: '#E4D8C4', true: Colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>

            <View style={[styles.cardDivider, { backgroundColor: borderCol }]} />

            <View style={styles.cardBlock}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: Spacing.sm }}>
                  <Text style={[styles.cardLabel, { color: textBody }]}>
                    Future Store Personalization Consent
                  </Text>
                  <Text style={[styles.malaExplainer, { color: textDim }]}>
                    Optional: remember items you click in the upcoming Store to suggest relevant
                    spiritual products.
                  </Text>
                </View>
                <Switch
                  value={preferences.consent.personalizationInterestConsent}
                  onValueChange={(val) =>
                    updateConsent({ personalizationInterestConsent: val })
                  }
                  trackColor={{ false: '#E4D8C4', true: Colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <Pressable
                onPress={() => setShowConsentModal(true)}
                style={[styles.consentBtn, { backgroundColor: warmBg, borderColor: borderCol }]}
              >
                <ShieldCheck size={16} color={accentText} strokeWidth={1.9} />
                <Text style={[styles.consentBtnText, { color: accentText }]}>
                  {t('settings.manageConsent', 'Review Privacy & Data Consent')}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setDeleteError('');
                  setShowDeleteModal(true);
                }}
                style={({ pressed }) => [
                  styles.deleteAccountBtn,
                  {
                    backgroundColor: isDarkTheme ? '#2B1615' : '#FFF4F2',
                    borderColor: isDarkTheme ? 'rgba(229, 98, 84, 0.35)' : 'rgba(196, 69, 54, 0.3)',
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Trash2 size={15} color="#C44536" strokeWidth={2} />
                <Text style={styles.deleteAccountBtnText}>
                  Delete Account &amp; Data
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Custom Mala Size Modal */}
      <Modal
        visible={showCustomModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCustomModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.customModalCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
            <Text style={[styles.customModalTitle, { fontFamily: titleFont, color: textMain }]}>
              Custom Mala Size
            </Text>
            <Text style={[styles.customModalDesc, { color: textSub }]}>
              Enter how many beads to count per completed round (e.g. 21, 33, 108):
            </Text>
            <TextInput
              style={[
                styles.customInput,
                { backgroundColor: warmBg, borderColor: borderCol, color: accentText },
              ]}
              keyboardType="number-pad"
              value={customBeadInput}
              onChangeText={setCustomBeadInput}
              maxLength={4}
            />
            <View style={styles.modalBtnRow}>
              <Pressable onPress={() => setShowCustomModal(false)} style={styles.modalCancelBtn}>
                <Text style={[styles.modalCancelText, { color: textSub }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSaveCustomMala} style={styles.modalSaveBtn}>
                <Text style={styles.modalSaveText}>Set Beads</Text>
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

      {/* Privacy & Data Consent Modal */}
      <ConsentModal
        visible={showConsentModal}
        onClose={() => setShowConsentModal(false)}
        mode="settings"
      />

      {/* Google Sign-In / Guest Choice Modal */}
      <AccountChoiceModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {/* Permanent Delete Account & Data Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isDeletingAccount) {
            setShowDeleteModal(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.customModalCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
            <Text style={[styles.customModalTitle, { fontFamily: titleFont, color: '#C44536' }]}>
              Delete Account &amp; Data?
            </Text>
            <Text style={[styles.customModalDesc, { color: textSub }]}>
              {isGuest
                ? 'This will permanently erase all Japa counts, streaks, custom mantras, and preferences stored on this device.'
                : 'This will permanently delete your Google-linked Sanctuary profile and Japa backup from our cloud servers, as well as all local data on this device. This cannot be undone.'}
            </Text>

            {deleteError ? (
              <Text style={styles.deleteErrorText}>{deleteError}</Text>
            ) : null}

            <View style={styles.modalBtnRow}>
              <Pressable
                disabled={isDeletingAccount}
                onPress={() => setShowDeleteModal(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={[styles.modalCancelText, { color: textSub }]}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={isDeletingAccount}
                onPress={handleConfirmDeleteAccount}
                style={({ pressed }) => [styles.deleteConfirmBtn, pressed && styles.pressed]}
              >
                {isDeletingAccount ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveText}>Delete Forever</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
  },
  topBarCenter: {
    alignItems: 'center',
  },
  omTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  topBarSubtitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  profileCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.md,
    ...Shadows.diya,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  profileAvatarImg: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  profileAvatarFallback: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 22,
    fontWeight: '700',
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    flexShrink: 1,
  },
  profileRoleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  profileRoleText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10,
    fontWeight: '700',
  },
  profileEmail: {
    fontFamily: Typography.fontSans,
    fontSize: 12,
    marginTop: 2,
  },
  profileIdLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
  profileStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.lg,
    borderWidth: 1,
    paddingVertical: Spacing.sm + 2,
  },
  profileStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  profileStatValue: {
    fontSize: 17,
    fontWeight: '600',
  },
  profileStatLabel: {
    fontFamily: Typography.fontSans,
    fontSize: 10.5,
    marginTop: 1,
  },
  profileStatDivider: {
    width: 1,
    height: 28,
  },
  sectionWrap: {
    gap: Spacing.xs + 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 2,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardContainer: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    ...Shadows.diya,
  },
  cardBlock: {
    gap: Spacing.sm,
  },
  cardDivider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13.5,
    fontWeight: '600',
  },
  cardLabelSub: {
    fontSize: 11,
    fontWeight: '400',
  },
  currentMalaBadge: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11.5,
  },
  segmentGrid: {
    flexDirection: 'row',
    borderRadius: Radii.lg,
    padding: 4,
    gap: 4,
    borderWidth: 1,
  },
  segmentOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radii.md,
  },
  segmentOptionSelected: {
    backgroundColor: Colors.primary,
  },
  segmentNum: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '700',
  },
  segmentSub: {
    fontFamily: Typography.fontSans,
    fontSize: 10,
  },
  segmentTextSelected: {
    color: '#FFFFFF',
  },
  malaExplainer: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    lineHeight: 16,
  },
  reminderLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    flex: 1,
    paddingRight: Spacing.sm,
  },
  reminderIconBox: {
    width: 38,
    height: 38,
    borderRadius: Radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reminderTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '600',
  },
  muhurtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  muhurtaText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
  },
  muhurtaSub: {
    fontFamily: Typography.fontSans,
    fontSize: 10,
    marginTop: 2,
  },
  testBellRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  testBellLink: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11.5,
  },
  chimesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chimePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  chimePillSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  chimePillText: {
    fontFamily: Typography.fontSans,
    fontSize: 12.5,
  },
  chimePillTextSelected: {
    fontFamily: Typography.fontSansSemiBold,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  testVibrationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingVertical: 9,
  },
  testVibrationText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '600',
  },
  langGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  langCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: 4,
    borderRadius: Radii.lg,
    borderWidth: 1,
  },
  langCardSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
    borderWidth: 1.5,
  },
  langTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  langTitleSelected: {
    color: Colors.primaryDark,
  },
  langSub: {
    fontFamily: Typography.fontSans,
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  langSubSelected: {
    color: Colors.primaryDark,
    fontWeight: '600',
  },
  guestWarningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  guestWarningText: {
    flex: 1,
    fontFamily: Typography.fontSans,
    fontSize: 11,
    lineHeight: 15,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radii.md,
    paddingVertical: 11,
    paddingHorizontal: 10,
    ...Shadows.saffronGlow,
  },
  exportBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  secondaryBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '600',
  },
  consentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingVertical: 9,
    marginTop: 4,
  },
  consentBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  exportStatusText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 12, 8, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  customModalCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    ...Shadows.diya,
  },
  customModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  customModalDesc: {
    fontFamily: Typography.fontSans,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  customInput: {
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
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
  deleteAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingVertical: 9,
    marginTop: 6,
  },
  deleteAccountBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
    color: '#C44536',
  },
  deleteConfirmBtn: {
    backgroundColor: '#C44536',
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  deleteErrorText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11.5,
    color: '#C44536',
    marginBottom: Spacing.sm,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
});
