import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';

interface AccountChoiceModalProps {
  visible: boolean;
  onClose: () => void;
}

const AccountChoiceModalBody: React.FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const { preferences, isDarkTheme, chooseGuestMode, loginWithGoogle } = useSadhana();

  const [personalizationOptIn, setPersonalizationOptIn] = useState(
    preferences.consent.personalizationInterestConsent
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const surfaceBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const cardBg = isDarkTheme ? Colors.eyesClosedSurface : Colors.surfaceWarm;
  const textMain = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const textBody = isDarkTheme ? Colors.eyesClosedText : Colors.textPrimary;
  const textMuted = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const borderCol = isDarkTheme ? Colors.eyesClosedBorder : 'rgba(222, 193, 177, 0.5)';
  const accentText = isDarkTheme ? Colors.goldLight : Colors.primaryDark;

  const handleGuestContinue = () => {
    if (isLoading) return;
    chooseGuestMode();
    onClose();
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setIsLoading(true);
    const res = await loginWithGoogle({
      personalizationInterestConsent: personalizationOptIn,
    });
    setIsLoading(false);

    if (!res.success) {
      if (!res.cancelled) {
        setErrorMessage(res.message || 'Google Sign-In failed. Please try again.');
      }
      return;
    }

    onClose();
  };

  return (
    <View style={[styles.container, { backgroundColor: surfaceBg, borderColor: borderCol }]}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons name="account-heart-outline" size={22} color={Colors.primary} />
          <Text style={[styles.title, { color: textMain }]}>Save Your Japam Data</Text>
        </View>

        <Pressable onPress={handleGuestContinue} hitSlop={10} style={styles.closeBtn}>
          <Ionicons name="close" size={20} color={textMuted} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={[styles.introText, { color: textMuted }]}>
          Choose how you want to keep your beads, malas, and sankalpa streaks safe:
        </Text>

        {/* Option 1: Continue with Google */}
        <Pressable
          onPress={handleGoogleSignIn}
          disabled={isLoading}
          style={({ pressed }) => [
            styles.optionCardPrimary,
            { backgroundColor: cardBg },
            pressed && styles.pressed,
            isLoading && { opacity: 0.75 },
          ]}
        >
          <View style={styles.recommendedBadge}>
            <Text style={styles.recommendedText}>CLOUD RECORDING</Text>
          </View>

          <View style={styles.optionRow}>
            <View style={styles.optionIconPrimary}>
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="logo-google" size={20} color="#FFFFFF" />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optionTitle, { color: textMain }]}>
                {isLoading ? 'Connecting to Google...' : 'Continue with Google'}
              </Text>
              <Text style={[styles.optionDesc, { color: textMuted }]}>
                Connect your Unique ID ({preferences.userId || '...'}) to MongoDB Cloud in one tap.
                Every bead, mala, and streak starts recording securely across devices.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
          </View>
        </Pressable>

        {/* Future Store Personalization Opt-In */}
        <View style={[styles.consentBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={[styles.consentTitle, { color: textBody }]}>
                Future Store Personalization (Optional)
              </Text>
              <Text style={[styles.consentSub, { color: textMuted }]}>
                Allow remembering items you explore when our Sacred Store launches later so we can
                suggest relevant items.
              </Text>
            </View>
            <Switch
              value={personalizationOptIn}
              onValueChange={setPersonalizationOptIn}
              trackColor={{ false: '#CFC5B4', true: Colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Option 2: Continue as Guest */}
        <Pressable
          onPress={handleGuestContinue}
          disabled={isLoading}
          style={({ pressed }) => [
            styles.optionCardSecondary,
            { backgroundColor: cardBg, borderColor: borderCol },
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.optionRow}>
            <View style={[styles.optionIconSecondary, { borderColor: borderCol }]}>
              <Ionicons name="person-outline" size={20} color={accentText} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optionTitle, { color: textMain }]}>
                Continue as Guest (Temporary)
              </Text>
              <Text style={[styles.optionDesc, { color: textMuted }]}>
                Temporary device storage only. Your mala counts and streaks will be lost if you
                uninstall the app or clear app data. Sign in with Google anytime to back up to the
                cloud.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={textMuted} />
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
};

export const AccountChoiceModal: React.FC<AccountChoiceModalProps> = ({ visible, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {visible ? <AccountChoiceModalBody onClose={onClose} /> : null}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  container: {
    width: '100%',
    maxWidth: 410,
    maxHeight: '90%',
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
    paddingBottom: Spacing.sm,
  },
  introText: {
    fontFamily: Typography.fontSans,
    fontSize: 12.5,
    lineHeight: 18,
  },
  optionCardPrimary: {
    borderRadius: Radii.xl,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    position: 'relative',
    marginTop: 6,
  },
  recommendedBadge: {
    position: 'absolute',
    top: -10,
    right: 14,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.full,
  },
  recommendedText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  optionCardSecondary: {
    borderRadius: Radii.xl,
    padding: Spacing.md,
    borderWidth: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  optionIconPrimary: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionIconSecondary: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 14,
    fontWeight: '700',
  },
  optionDesc: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 3,
  },
  consentBox: {
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  consentTitle: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  consentSub: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: 'rgba(186, 26, 26, 0.1)',
  },
  errorText: {
    flex: 1,
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11.5,
    color: Colors.error,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
