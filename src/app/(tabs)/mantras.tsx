import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  PlusCircle,
  Repeat,
  Search,
  Star,
  Trash2,
  X,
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
import { AddMantraModal } from '../../components/common/AddMantraModal';
import { RoundsPickerModal } from '../../components/common/RoundsPickerModal';
import { SacredLotusIcon } from '../../components/common/SacredIcons';
import { PLAIN_MALA_ID } from '../../constants/initialData';
import { Mantra } from '../../types';

type FilterTab = 'all' | 'sankalpas' | 'traditional' | 'favorites';

export default function MantrasScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const {
    mantras,
    activeMantraId,
    selectMantra,
    toggleFavorite,
    addMantra,
    deleteCustomMantra,
    preferences,
    isDarkTheme,
    customMantrasCount,
    maxCustomMantras,
    canAddMoreMantras,
  } = useSadhana();

  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [roundsTargetMantra, setRoundsTargetMantra] = useState<Mantra | null>(null);

  const titleFont = getFont('en', 'heading');

  const bg = isDarkTheme ? Colors.eyesClosedBg : Colors.background;
  const cardBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const warmBg = isDarkTheme ? Colors.eyesClosedSurface : Colors.surfaceWarm;
  const textMain = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const textBody = isDarkTheme ? Colors.eyesClosedText : Colors.textPrimary;
  const textSub = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const borderCol = isDarkTheme ? Colors.eyesClosedBorder : Colors.borderLight;
  const accentText = isDarkTheme ? Colors.goldLight : Colors.primaryDark;

  const matchesSearch = (m: Mantra, query: string): boolean => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      m.title.toLowerCase().includes(q) ||
      m.transliteration.toLowerCase().includes(q) ||
      m.scriptText.en.toLowerCase().includes(q) ||
      m.scriptText.hi.toLowerCase().includes(q) ||
      m.scriptText.te.toLowerCase().includes(q) ||
      m.tagLabel.toLowerCase().includes(q) ||
      (m.meaning ? m.meaning.toLowerCase().includes(q) : false)
    );
  };

  const filteredMantras = useMemo(() => {
    const filtered = mantras.filter((m) => {
      if (!matchesSearch(m, searchQuery)) return false;
      if (activeFilter === 'favorites') return m.isFavorite;
      if (activeFilter === 'sankalpas')
        return Boolean(
          m.isCustom || m.id.startsWith('custom-') || m.category === 'sankalpa' || m.goal >= 50000
        );
      if (activeFilter === 'traditional')
        return (
          m.id !== PLAIN_MALA_ID &&
          (m.category === 'vedic' ||
            m.category === 'healing' ||
            m.category === 'bhakti' ||
            m.category === 'traditional' ||
            m.category === 'daily')
        );
      return true;
    });

    // Keep Plain Mala pinned at the top so testers can access unguided chanting immediately
    return [...filtered].sort((a, b) => {
      if (a.id === PLAIN_MALA_ID) return -1;
      if (b.id === PLAIN_MALA_ID) return 1;
      return 0;
    });
  }, [mantras, activeFilter, searchQuery]);

  const handleChantNow = (mantra: Mantra) => {
    selectMantra(mantra.id);
    router.push('/(tabs)');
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

        <View style={styles.brandRow}>
          <SacredLotusIcon size={18} color={Colors.primary} focused />
          <Text style={[styles.brandTitle, { fontFamily: titleFont, color: accentText }]}>
            Naam Jaap
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/settings')}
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
        {/* Clean Screen Title */}
        <View style={styles.headerSection}>
          <Text style={[styles.screenHeadline, { fontFamily: titleFont, color: textMain }]}>
            {t('mantras.title')}
          </Text>
          <Text style={[styles.screenSubtitle, { color: textSub }]}>
            {t('mantras.subtitle')}
          </Text>
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchWrap,
            { backgroundColor: cardBg, borderColor: borderCol },
          ]}
        >
          <Search size={17} color={textSub} strokeWidth={1.9} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('mantras.search')}
            placeholderTextColor={textSub}
            style={[styles.searchInput, { color: textBody }]}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <X size={17} color={textSub} strokeWidth={2} />
            </Pressable>
          )}
        </View>

        {/* Filter Quick Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(
            [
              { id: 'all', label: t('mantras.all') },
              { id: 'sankalpas', label: t('mantras.sankalpas') },
              { id: 'traditional', label: t('mantras.traditional') },
              { id: 'favorites', label: t('mantras.favorites') },
            ] as const
          ).map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveFilter(tab.id)}
                style={[
                  styles.filterPill,
                  { backgroundColor: cardBg, borderColor: borderCol },
                  isActive && styles.filterPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    { color: textSub },
                    isActive && styles.filterPillTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Mantras List */}
        <View style={styles.cardsList}>
          {filteredMantras.length === 0 ? (
            <View
              style={[
                styles.emptyBox,
                { backgroundColor: cardBg, borderColor: borderCol },
              ]}
            >
              <Text style={[styles.emptyText, { color: textSub }]}>
                {t('mantras.noSearchResults', 'No mantras match your search.')}
              </Text>
            </View>
          ) : (
            filteredMantras.map((mantra) => {
              const isCurrentlyActive = mantra.id === activeMantraId;
              const isPlainMala = mantra.id === PLAIN_MALA_ID;
              const isCustom = Boolean(mantra.isCustom || mantra.id.startsWith('custom-'));
              const displayTitle = isPlainMala
                ? t('mantras.plainMalaTitle', mantra.title)
                : mantra.title;
              const displayMeaning = isPlainMala
                ? t('mantras.plainMalaMeaning', mantra.meaning || '')
                : mantra.meaning;
              const hasGoal = mantra.goal > 0;
              const progressPercent = hasGoal
                ? Math.min(
                    100,
                    parseFloat(((mantra.totalChanted / mantra.goal) * 100).toFixed(1))
                  )
                : 0;
              const remainingChants = hasGoal
                ? Math.max(0, mantra.goal - mantra.totalChanted)
                : 0;
              const estDays = hasGoal ? Math.ceil(remainingChants / 500) : 0;

              if (isCurrentlyActive) {
                return (
                  <View
                    key={mantra.id}
                    style={[
                      styles.activeMantraCard,
                      { backgroundColor: cardBg },
                    ]}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.activeTagPill}>
                        <View style={styles.pulseDot} />
                        <Text style={styles.activeTagText}>
                          {isCustom
                            ? 'Custom • Active'
                            : isPlainMala
                            ? t('mantras.plainMalaActiveTag', 'Free Chanting • Active')
                            : t('mantras.activeDaily')}
                        </Text>
                      </View>

                      <View style={styles.cardTopActions}>
                        {isCustom ? (
                          <Pressable
                            onPress={() => deleteCustomMantra(mantra.id)}
                            hitSlop={8}
                            style={styles.deleteIconBtn}
                          >
                            <Trash2 size={16} color={Colors.error} strokeWidth={1.9} />
                          </Pressable>
                        ) : null}
                        <Pressable onPress={() => toggleFavorite(mantra.id)} hitSlop={8}>
                          <Star
                            size={19}
                            color={Colors.primary}
                            fill={mantra.isFavorite ? Colors.primary : 'none'}
                            strokeWidth={1.9}
                          />
                        </Pressable>
                      </View>
                    </View>

                    <Text
                      style={[
                        styles.activeCardTitle,
                        { fontFamily: titleFont, color: textMain },
                      ]}
                    >
                      {displayTitle}
                    </Text>
                    <Text style={[styles.scriptSubtext, { color: textSub }]}>
                      {isPlainMala
                        ? t('mantras.plainMalaSubtitle', 'Chant any mantra freely')
                        : `${mantra.scriptText.hi} • ${mantra.scriptText.te}`}
                    </Text>
                    {displayMeaning ? (
                      <Text style={[styles.meaningText, { color: textSub }]}>
                        &ldquo;{displayMeaning}&rdquo;
                      </Text>
                    ) : null}

                    <View
                      style={[
                        styles.metricsBox,
                        { backgroundColor: warmBg, borderColor: borderCol },
                      ]}
                    >
                      <View style={styles.metricRow}>
                        <View>
                          <Text style={[styles.metricLabel, { color: textSub }]}>
                            {t('mantras.totalChanted')}
                          </Text>
                          <Text style={[styles.metricValue, { color: accentText }]}>
                            {mantra.totalChanted.toLocaleString()}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={[styles.metricLabel, { color: textSub }]}>
                            {t('mantras.goal')}
                          </Text>
                          <Text style={[styles.goalValue, { color: textBody }]}>
                            {hasGoal
                              ? `${mantra.goal.toLocaleString()} (${
                                  mantra.goal >= 100000 ? '1 Lakh' : 'Sankalpa'
                                })`
                              : t('mantras.noGoal')}
                          </Text>
                        </View>
                      </View>

                      {hasGoal && (
                        <>
                          <View style={styles.progressBarTrack}>
                            <View
                              style={[
                                styles.progressBarFill,
                                { width: `${progressPercent}%` },
                              ]}
                            />
                          </View>

                          <View style={styles.progressSubRow}>
                            <Text style={[styles.percentText, { color: accentText }]}>
                              {progressPercent}% Complete
                            </Text>
                            <Text style={styles.daysText}>
                              {remainingChants === 0
                                ? 'Sankalpa Complete'
                                : `Finish in ~${estDays} days`}
                            </Text>
                          </View>
                        </>
                      )}
                    </View>

                    <View style={styles.ctaRow}>
                      <Pressable
                        onPress={() => setRoundsTargetMantra(mantra)}
                        style={[
                          styles.roundsPillBtn,
                          { backgroundColor: warmBg, borderColor: borderCol },
                        ]}
                      >
                        <Repeat size={13} color={accentText} strokeWidth={2} />
                        <Text style={[styles.roundsPillText, { color: accentText }]}>
                          {mantra.roundsPerSession}{' '}
                          {mantra.roundsPerSession === 1 ? 'Round' : 'Rounds'}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => handleChantNow(mantra)}
                        style={({ pressed }) => [pressed && styles.pressed]}
                      >
                        <LinearGradient
                          colors={[...Gradients.saffronButton]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.chantNowBtn}
                        >
                          <Text style={styles.chantNowText}>{t('mantras.chantNow')}</Text>
                          <ArrowRight size={15} color="#FFFFFF" strokeWidth={2.2} />
                        </LinearGradient>
                      </Pressable>
                    </View>
                  </View>
                );
              }

              return (
                <Pressable
                  key={mantra.id}
                  onPress={() => handleChantNow(mantra)}
                  style={({ pressed }) => [
                    styles.standardCard,
                    { backgroundColor: cardBg, borderColor: borderCol },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.cardTopRow}>
                    <View style={[styles.standardTagPill, { backgroundColor: warmBg }]}>
                      <Text style={[styles.standardTagText, { color: textSub }]}>
                        {isCustom
                          ? 'Custom Mantra'
                          : isPlainMala
                          ? t('mantras.plainMalaTag', mantra.tagLabel)
                          : mantra.tagLabel}
                      </Text>
                    </View>

                    <View style={styles.cardTopActions}>
                      {isCustom ? (
                        <Pressable
                          onPress={() => deleteCustomMantra(mantra.id)}
                          hitSlop={8}
                          style={styles.deleteIconBtn}
                        >
                          <Trash2 size={15} color={Colors.error} strokeWidth={1.9} />
                        </Pressable>
                      ) : null}
                      <Pressable onPress={() => toggleFavorite(mantra.id)} hitSlop={8}>
                        <Star
                          size={18}
                          color={mantra.isFavorite ? Colors.primary : textSub}
                          fill={mantra.isFavorite ? Colors.primary : 'none'}
                          strokeWidth={1.9}
                        />
                      </Pressable>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.standardTitle,
                      { fontFamily: titleFont, color: textMain },
                    ]}
                  >
                    {displayTitle}
                  </Text>
                  <Text style={[styles.standardScript, { color: textSub }]}>
                    {isPlainMala
                      ? t('mantras.plainMalaSubtitle', 'Chant any mantra freely')
                      : preferences.language === 'te'
                      ? mantra.scriptText.te
                      : preferences.language === 'hi'
                      ? mantra.scriptText.hi
                      : mantra.transliteration}
                  </Text>
                  {displayMeaning ? (
                    <Text numberOfLines={2} style={[styles.meaningText, { color: textSub }]}>
                      {displayMeaning}
                    </Text>
                  ) : null}

                  <View style={[styles.standardFooter, { borderTopColor: borderCol }]}>
                    <Text style={[styles.standardChanted, { color: textSub }]}>
                      {t('mantras.chantsConsecrated', {
                        count: mantra.totalChanted.toLocaleString(),
                      })}
                    </Text>
                    <View style={styles.standardRightActions}>
                      <Pressable
                        onPress={() => setRoundsTargetMantra(mantra)}
                        hitSlop={6}
                        style={[
                          styles.roundsMiniPill,
                          { backgroundColor: warmBg, borderColor: borderCol },
                        ]}
                      >
                        <Text style={[styles.roundsMiniText, { color: accentText }]}>
                          {mantra.roundsPerSession}R
                        </Text>
                      </Pressable>
                      <View style={styles.chantNowInline}>
                        <Text style={styles.tapToSelect}>Chant</Text>
                        <ArrowRight size={12} color={Colors.goldDark} strokeWidth={2.2} />
                      </View>
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {/* Add Custom Mantra Button (Max 2 Custom Mantras) */}
        <Pressable
          onPress={() => {
            if (canAddMoreMantras) {
              setIsAddModalVisible(true);
            }
          }}
          disabled={!canAddMoreMantras}
          style={({ pressed }) => [
            styles.addMantraBtn,
            { backgroundColor: cardBg, borderColor: Colors.borderGold },
            !canAddMoreMantras && { opacity: 0.65 },
            pressed && canAddMoreMantras && styles.pressed,
          ]}
        >
          {canAddMoreMantras ? (
            <PlusCircle size={19} color={Colors.primary} strokeWidth={2} />
          ) : (
            <CheckCircle2 size={19} color={textSub} strokeWidth={2} />
          )}
          <Text style={[styles.addMantraBtnText, { color: accentText }]}>
            {canAddMoreMantras
              ? `${t('mantras.addMantra')} (${customMantrasCount}/${maxCustomMantras})`
              : `Custom Mantras Limit Reached (${customMantrasCount}/${maxCustomMantras})`}
          </Text>
        </Pressable>
        {!canAddMoreMantras ? (
          <Text style={[styles.limitHintText, { color: textSub }]}>
            Delete a custom mantra above if you want to add a different one.
          </Text>
        ) : null}
      </ScrollView>

      {/* Add Mantra Modal */}
      <AddMantraModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        onAddMantra={(newMantra) => {
          const res = addMantra(newMantra);
          if (res.success) {
            router.push('/(tabs)');
          }
        }}
      />

      {/* Rounds Picker Modal */}
      {roundsTargetMantra ? (
        <RoundsPickerModal
          visible={Boolean(roundsTargetMantra)}
          mantraId={roundsTargetMantra.id}
          mantraTitle={
            roundsTargetMantra.id === PLAIN_MALA_ID
              ? t('mantras.plainMalaTitle', roundsTargetMantra.title)
              : roundsTargetMantra.title
          }
          initialRounds={roundsTargetMantra.roundsPerSession}
          onClose={() => setRoundsTargetMantra(null)}
        />
      ) : null}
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
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandTitle: {
    fontSize: 21,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  headerSection: {
    marginBottom: Spacing.md,
  },
  screenHeadline: {
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  screenSubtitle: {
    fontFamily: Typography.fontSans,
    fontSize: 13,
    marginTop: 2,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: Radii.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    marginBottom: Spacing.md,
    ...Shadows.subtle,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.fontSans,
    fontSize: 13.5,
    paddingVertical: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: Spacing.md,
  },
  filterPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 7,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterPillText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
  },
  filterPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cardsList: {
    gap: Spacing.md,
  },
  emptyBox: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Typography.fontSans,
    fontSize: 13,
  },
  activeMantraCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(220, 107, 25, 0.45)',
    ...Shadows.diya,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  cardTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  deleteIconBtn: {
    padding: 2,
  },
  activeTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderRadius: Radii.full,
    backgroundColor: Colors.primaryLight,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  activeTagText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  activeCardTitle: {
    fontSize: 19,
    fontWeight: '600',
    marginTop: 2,
  },
  scriptSubtext: {
    fontFamily: Typography.fontSans,
    fontSize: 12.5,
    marginTop: 2,
  },
  meaningText: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
    fontStyle: 'italic',
    lineHeight: 16.5,
    marginTop: 6,
    marginBottom: Spacing.sm,
  },
  metricsBox: {
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  metricLabel: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
  },
  metricValue: {
    fontFamily: Typography.fontPlayfair,
    fontSize: 18,
    fontWeight: '700',
  },
  goalValue: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
  },
  progressBarTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(185, 142, 52, 0.22)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  percentText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
  },
  daysText: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    color: Colors.goldDark,
  },
  ctaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  roundsPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  roundsPillText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  chantNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
    ...Shadows.saffronGlow,
  },
  chantNowText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  standardCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    ...Shadows.subtle,
  },
  standardTagPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 2,
    borderRadius: Radii.full,
  },
  standardTagText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 10.5,
  },
  standardTitle: {
    fontSize: 16.5,
    fontWeight: '600',
    marginTop: 2,
  },
  standardScript: {
    fontFamily: Typography.fontSans,
    fontSize: 12,
    marginTop: 2,
  },
  standardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs + 2,
    borderTopWidth: 1,
  },
  standardChanted: {
    fontFamily: Typography.fontSans,
    fontSize: 11.5,
  },
  standardRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roundsMiniPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  roundsMiniText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
    fontWeight: '600',
  },
  chantNowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  tapToSelect: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11.5,
    color: Colors.goldDark,
  },
  addMantraBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: Radii.lg,
    borderWidth: 1,
    paddingVertical: Spacing.md,
    marginTop: Spacing.lg,
    ...Shadows.subtle,
  },
  addMantraBtnText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '600',
  },
  limitHintText: {
    fontFamily: Typography.fontSans,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 6,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
});
