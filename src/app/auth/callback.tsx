import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ ticket?: string; error?: string }>();
  const { isInitialized, isDarkTheme, completeGoogleTicket, completeOnboarding } = useSadhana();

  const [runtimeError, setRuntimeError] = useState<string>('');
  const handledRef = useRef(false);

  const oauthError = typeof params.error === 'string' ? params.error : undefined;
  const ticket = typeof params.ticket === 'string' ? params.ticket : undefined;

  useEffect(() => {
    // Let expo-web-browser notify opener popup and close window when opened as a popup
    try {
      const result = WebBrowser.maybeCompleteAuthSession();
      const hasOpener =
        Platform.OS === 'web' && typeof window !== 'undefined' && Boolean(window.opener);

      if (result.type === 'success' && hasOpener) {
        const closeTimer = setTimeout(() => {
          try {
            window.close();
          } catch {
            // ignore
          }
        }, 250);
        return () => clearTimeout(closeTimer);
      }
    } catch {
      // Fallback effect below will exchange the ticket directly if window.opener is unavailable
    }
  }, []);

  useEffect(() => {
    if (!isInitialized || handledRef.current || oauthError || !ticket) return;

    const hasOpener = Platform.OS === 'web' && typeof window !== 'undefined' && Boolean(window.opener);
    // Give popup postMessage a short window to close first; otherwise complete sign-in directly in this tab
    const timer = setTimeout(
      async () => {
        if (handledRef.current) return;
        handledRef.current = true;
        const res = await completeGoogleTicket(ticket);
        if (res.success) {
          await completeOnboarding();
          router.replace('/(tabs)');
        } else {
          setRuntimeError(res.message || 'Could not complete Google Sign-In.');
        }
      },
      hasOpener ? 900 : 100
    );

    return () => clearTimeout(timer);
  }, [
    isInitialized,
    ticket,
    oauthError,
    completeGoogleTicket,
    completeOnboarding,
    router,
  ]);

  const hasError = Boolean(oauthError || runtimeError);
  const statusMessage = oauthError
    ? oauthError === 'access_denied'
      ? 'Google Sign-In was cancelled.'
      : `Google Sign-In failed (${oauthError}).`
    : runtimeError || 'Completing Google Sign-In...';

  const bg = isDarkTheme ? Colors.eyesClosedBg : Colors.background;
  const cardBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const textMain = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const textSub = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const borderCol = isDarkTheme ? Colors.eyesClosedBorder : 'rgba(222, 193, 177, 0.5)';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: borderCol }]}>
        {hasError ? (
          <Ionicons name="alert-circle-outline" size={38} color={Colors.error} />
        ) : (
          <ActivityIndicator size="large" color={Colors.primary} />
        )}
        <Text style={[styles.title, { color: textMain }]}>
          {hasError ? 'Sign-In Notice' : 'Connecting to Sanctuary'}
        </Text>
        <Text style={[styles.subtitle, { color: textSub }]}>{statusMessage}</Text>

        {hasError ? (
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.btnText}>Return to Naam Jaap</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: Radii.xxl,
    borderWidth: 1.2,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  subtitle: {
    fontFamily: Typography.fontSans,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  btn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radii.full,
  },
  btnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
