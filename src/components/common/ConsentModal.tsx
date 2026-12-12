import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Switch,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';

interface ConsentModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirmAccept?: () => void;
  mode?: 'onboarding' | 'settings';
}

export const ConsentModal: React.FC<ConsentModalProps> = ({
  visible,
  onClose,
  onConfirmAccept,
  mode = 'settings',
}) => {
  const { preferences, updateConsent, isDarkTheme } = useSadhana();
  const { consent, userId } = preferences;

  const surfaceBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const cardBg = isDarkTheme ? Colors.eyesClosedSurface : Colors.surfaceWarm;
  const textPrimary = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const textMuted = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const borderCol = isDarkTheme ? Colors.eyesClosedBorder : 'rgba(222, 193, 177, 0.5)';

  const handlePrimaryAction = () => {
    if (!consent.acceptedTermsAndPrivacy) {
      updateConsent({ acceptedTermsAndPrivacy: true });
    }
    if (onConfirmAccept) {
      onConfirmAccept();
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: surfaceBg, borderColor: borderCol }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="shield-checkmark-outline" size={22} color={Colors.primary} />
              <Text style={[styles.title, { color: textPrimary }]}>
                Data Privacy &amp; Consent
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={textMuted} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Unique ID badge */}
            <View style={[styles.idBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
              <View style={styles.idRow}>
                <MaterialCommunityIcons
                  name="identifier"
                  size={18}
                  color={isDarkTheme ? Colors.goldLight : Colors.primaryDark}
                />
                <Text style={[styles.idLabel, { color: textPrimary }]}>
                  Your Unique Sanctuary ID
                </Text>
              </View>
              <Text
                selectable
                style={[
                  styles.idValue,
                  { color: isDarkTheme ? Colors.goldLight : Colors.primaryDark },
                ]}
              >
                {userId || 'Generating...'}
              </Text>
              <Text style={[styles.idHint, { color: textMuted }]}>
                Every user receives a unique ID so your Japa counts are cached locally on this
                device and can be retrieved from MongoDB cloud backup without requiring a mandatory
                login.
              </Text>
            </View>

            {/* 1. Local Caching & Japa Data Storage */}
            <View style={[styles.sectionCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
              <View style={styles.sectionHeader}>
                <Ionicons name="hardware-chip-outline" size={18} color={Colors.primary} />
                <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                  1. Essential Japa &amp; Cache Storage (Always Active)
                </Text>
              </View>
              <Text style={[styles.sectionBody, { color: textMuted }]}>
                Your bead counts, completed malas, streaks, sankalpas, and mantra preferences are
                stored locally in fast device cache so chanting always works offline and never loses
                progress.
              </Text>
            </View>

            {/* 2. MongoDB Cloud Sync Consent */}
            <View style={[styles.sectionCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
              <View style={styles.switchRow}>
                <View style={styles.switchTextWrap}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="cloud-upload-outline" size={18} color={Colors.primary} />
                    <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                      2. MongoDB Cloud Backup &amp; Retrieval
                    </Text>
                  </View>
                  <Text style={[styles.sectionBody, { color: textMuted }]}>
                    Allow syncing your Japa progress, rounds, and mantras under your Unique ID to
                    our MongoDB database so you can retrieve your data anytime.
                  </Text>
                </View>
                <Switch
                  value={consent.cloudSyncConsent}
                  onValueChange={(val) => updateConsent({ cloudSyncConsent: val })}
                  trackColor={{ false: '#CFC5B4', true: Colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>

            {/* 3. Future Sacred Store Interest Consent */}
            <View style={[styles.sectionCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
              <View style={styles.switchRow}>
                <View style={styles.switchTextWrap}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="sparkles-outline" size={18} color={Colors.goldDark} />
                    <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                      3. Future Store Personalization (Optional)
                    </Text>
                  </View>
                  <Text style={[styles.sectionBody, { color: textMuted }]}>
                    When our Sacred Store launches in the future, allow recording which spiritual
                    items (e.g., Rudraksha malas, puja essentials) you view or tap, linked to your
                    Unique ID, to recommend products aligned with your interests. You can turn this
                    off anytime without affecting your chanting.
                  </Text>
                </View>
                <Switch
                  value={consent.personalizationInterestConsent}
                  onValueChange={(val) =>
                    updateConsent({ personalizationInterestConsent: val })
                  }
                  trackColor={{ false: '#CFC5B4', true: Colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>

            {/* 4. Terms & Privacy */}
            <Pressable
              onPress={() =>
                updateConsent({
                  acceptedTermsAndPrivacy: !consent.acceptedTermsAndPrivacy,
                })
              }
              style={[styles.termsRow, { backgroundColor: cardBg, borderColor: borderCol }]}
            >
              <Ionicons
                name={consent.acceptedTermsAndPrivacy ? 'checkbox' : 'square-outline'}
                size={22}
                color={consent.acceptedTermsAndPrivacy ? Colors.primary : textMuted}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.termsTitle, { color: textPrimary }]}>
                  I accept the Privacy Policy &amp; Data Terms (v{consent.policyVersion})
                </Text>
                <Text style={[styles.termsSub, { color: textMuted }]}>
                  We never sell your devotional history or show ads during chanting. You may export
                  or delete your data anytime.
                </Text>
              </View>
            </Pressable>
          </ScrollView>

          <Pressable
            onPress={handlePrimaryAction}
            style={({ pressed }) => [styles.confirmBtn, pressed && styles.pressed]}
          >
            <Text style={styles.confirmBtnText}>
              {mode === 'onboarding' ? 'Accept & Enter Sanctuary' : 'Save Consent Preferences'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  container: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    borderRadius: Radii.xxl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 19,
    fontWeight: '600',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    gap: Spacing.md,
    paddingBottom: Spacing.md,
  },
  idBox: {
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    gap: 4,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  idLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '700',
  },
  idValue: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  idHint: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    lineHeight: 16,
  },
  sectionCard: {
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    gap: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  sectionBody: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
    lineHeight: 17,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  switchTextWrap: {
    flex: 1,
    gap: 4,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
  },
  termsTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '600',
  },
  termsSub: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  confirmBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.lg,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  confirmBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
  },
});
