import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSadhana } from '../context/SadhanaContext';
import { Colors, Spacing, Typography } from '../constants/theme';
import { JapamSplashArtwork } from '../components/common/JapamSplashArtwork';

export default function Index() {
  const { isInitialized, hasOnboarded, isDarkTheme } = useSadhana();
  const router = useRouter();

  useEffect(() => {
    if (!isInitialized) return;

    if (hasOnboarded) {
      router.replace('/(tabs)');
    } else {
      router.replace('/onboarding');
    }
  }, [isInitialized, hasOnboarded, router]);

  return (
    <View
      style={[
        styles.loadingContainer,
        { backgroundColor: isDarkTheme ? Colors.eyesClosedBg : Colors.background },
      ]}
    >
      <JapamSplashArtwork size={220} isDark={isDarkTheme} />
      <Text
        style={[
          styles.title,
          { color: isDarkTheme ? Colors.eyesClosedText : Colors.textPrimary },
        ]}
      >
        Naam Jaap
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  title: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 36,
    fontWeight: '600',
    marginTop: Spacing.sm,
    letterSpacing: 0.8,
  },
});
