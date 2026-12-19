import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  NotoSansTelugu_400Regular,
  NotoSansTelugu_600SemiBold,
  NotoSansTelugu_700Bold,
} from '@expo-google-fonts/noto-sans-telugu';
import {
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_600SemiBold,
} from '@expo-google-fonts/noto-sans-devanagari';
import { NotoSerifDevanagari_600SemiBold } from '@expo-google-fonts/noto-serif-devanagari';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import '../i18n';
import { SadhanaProvider, useSadhana } from '../context/SadhanaContext';
import {
  CrashErrorBoundary,
  initCrashReporting,
  wrapRootWithCrashReporting,
} from '../services/crashReportingService';
import * as WebBrowser from 'expo-web-browser';
import { Colors, Radii, Spacing, Typography } from '../constants/theme';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch {
  // Handled by /auth/callback fallback if window.opener is unavailable
}
initCrashReporting();
SplashScreen.preventAutoHideAsync();

function SanctuaryCrashFallback({ resetError }: { resetError: () => void }) {
  return (
    <View style={fallbackStyles.container}>
      <Text style={fallbackStyles.om}>ॐ</Text>
      <Text style={fallbackStyles.title}>Sanctuary Interrupted</Text>
      <Text style={fallbackStyles.subtitle}>
        Something unexpected occurred, and your local Japa counts remain safely cached on this
        device.
      </Text>
      <Pressable onPress={resetError} style={fallbackStyles.button}>
        <Text style={fallbackStyles.buttonText}>Restore Sanctuary</Text>
      </Pressable>
    </View>
  );
}

interface InAppReminderBanner {
  title: string;
  body: string;
}

function RootNavigator() {
  const { isInitialized, hasOnboarded, isDarkTheme } = useSadhana();
  const segments = useSegments();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [banner, setBanner] = useState<InAppReminderBanner | null>(null);

  useEffect(() => {
    if (!isInitialized) return;

    const currentSegment = segments[0] as string | undefined;
    if (currentSegment === 'auth') return;

    if (hasOnboarded) {
      if (currentSegment === 'onboarding' || currentSegment === undefined) {
        router.replace('/(tabs)');
      }
    } else {
      if (currentSegment !== 'onboarding') {
        router.replace('/onboarding');
      }
    }
  }, [isInitialized, hasOnboarded, segments, router]);

  // Foreground in-app reminder banner + tap-to-open-chant handler
  useEffect(() => {
    if (Platform.OS === 'web') return;

    let dismissTimer: ReturnType<typeof setTimeout> | null = null;

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const content = notification.request.content;
      setBanner({
        title: content.title || 'Naam Jaap — Sadhana Reminder',
        body: content.body || 'Begin your daily mantra chanting in sacred stillness.',
      });
      if (dismissTimer) clearTimeout(dismissTimer);
      dismissTimer = setTimeout(() => {
        setBanner(null);
      }, 6000);
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const targetUrl = response.notification.request.content.data?.url;
      setBanner(null);
      if (typeof targetUrl === 'string' && targetUrl.startsWith('/')) {
        router.push('/(tabs)');
      }
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
      if (dismissTimer) clearTimeout(dismissTimer);
    };
  }, [router]);

  return (
    <>
      <StatusBar style={isDarkTheme ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: isDarkTheme ? Colors.eyesClosedBg : '#FFF8F0' },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>

      {banner ? (
        <View
          style={[
            bannerStyles.wrapper,
            { top: Math.max(insets.top + 8, 16) },
          ]}
          pointerEvents="box-none"
        >
          <Pressable
            onPress={() => {
              setBanner(null);
              router.push('/(tabs)');
            }}
            style={[
              bannerStyles.card,
              {
                backgroundColor: isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory,
                borderColor: Colors.primary,
              },
            ]}
          >
            <View style={bannerStyles.iconWrap}>
              <Ionicons name="notifications" size={18} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  bannerStyles.title,
                  { color: isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary },
                ]}
              >
                {banner.title}
              </Text>
              <Text
                numberOfLines={2}
                style={[
                  bannerStyles.body,
                  { color: isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted },
                ]}
              >
                {banner.body}
              </Text>
            </View>
            <Pressable onPress={() => setBanner(null)} hitSlop={8}>
              <Ionicons
                name="close"
                size={18}
                color={isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted}
              />
            </Pressable>
          </Pressable>
        </View>
      ) : null}
    </>
  );
}

function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    NotoSansTelugu_400Regular,
    NotoSansTelugu_600SemiBold,
    NotoSansTelugu_700Bold,
    NotoSansDevanagari_400Regular,
    NotoSansDevanagari_600SemiBold,
    NotoSerifDevanagari_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <CrashErrorBoundary
      fallback={({ resetError }) => <SanctuaryCrashFallback resetError={resetError} />}
    >
      <SafeAreaProvider>
        <SadhanaProvider>
          <RootNavigator />
        </SadhanaProvider>
      </SafeAreaProvider>
    </CrashErrorBoundary>
  );
}

const bannerStyles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    zIndex: 999,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.xl,
    borderWidth: 1.5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '700',
  },
  body: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
    marginTop: 1,
  },
});

const fallbackStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  om: {
    fontSize: 40,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Typography.fontSans,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
    borderRadius: Radii.full,
  },
  buttonText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default wrapRootWithCrashReporting(RootLayout);
