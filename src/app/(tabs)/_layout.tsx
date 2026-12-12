import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BarChart3, BookOpen, SlidersHorizontal } from 'lucide-react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Colors, Typography } from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';
import { AppTourModal } from '../../components/common/AppTourModal';
import { SacredLotusIcon } from '../../components/common/SacredIcons';

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isDarkTheme, isAppTourVisible, completeAppTour } = useSadhana();

  const bottomInset = Math.max(insets.bottom, 10);
  const activePillBg = isDarkTheme
    ? 'rgba(220, 107, 25, 0.22)'
    : 'rgba(220, 107, 25, 0.12)';

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory,
            borderTopColor: isDarkTheme ? Colors.eyesClosedBorder : Colors.borderLight,
            borderTopWidth: 1,
            height: 64 + bottomInset,
            paddingBottom: bottomInset,
            paddingTop: 6,
            shadowColor: '#3E150D',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: isDarkTheme ? 0.3 : 0.05,
            shadowRadius: 12,
            elevation: 8,
          },
          tabBarItemStyle: {
            paddingVertical: 2,
          },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted,
          tabBarLabelStyle: {
            fontFamily: Typography.fontSansSemiBold,
            fontSize: 11,
            fontWeight: '600',
            lineHeight: 14,
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t('tabs.chant', 'Chant'),
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.tabIconPill, focused && { backgroundColor: activePillBg }]}>
                <SacredLotusIcon
                  size={20}
                  color={String(color)}
                  focused={focused}
                />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="mantras"
          options={{
            title: t('tabs.mantras', 'Mantras'),
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.tabIconPill, focused && { backgroundColor: activePillBg }]}>
                <BookOpen
                  size={18}
                  color={String(color)}
                  strokeWidth={focused ? 2.25 : 1.75}
                />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="progress"
          options={{
            title: t('tabs.progress', 'Progress'),
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.tabIconPill, focused && { backgroundColor: activePillBg }]}>
                <BarChart3
                  size={18}
                  color={String(color)}
                  strokeWidth={focused ? 2.25 : 1.75}
                />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: t('tabs.settings', 'Settings'),
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.tabIconPill, focused && { backgroundColor: activePillBg }]}>
                <SlidersHorizontal
                  size={18}
                  color={String(color)}
                  strokeWidth={focused ? 2.25 : 1.75}
                />
              </View>
            ),
          }}
        />
      </Tabs>
      <AppTourModal visible={isAppTourVisible} onFinish={completeAppTour} />
    </>
  );
}

const styles = StyleSheet.create({
  tabIconPill: {
    paddingHorizontal: 13,
    paddingVertical: 3,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
