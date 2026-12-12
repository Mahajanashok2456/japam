import { Language } from '../types';

export const Colors = {
  // Sacred Saffron & Burnished Gold
  primary: '#DC6B19',
  primaryDark: '#9A4306',
  primaryLight: '#FDE8D7',
  primaryContainer: '#EE8733',
  onPrimary: '#FFFFFF',

  // Temple Bronze & Kumkum Typography
  textPrimary: '#3E150D',
  textSecondary: '#5D2318',
  textMuted: '#6D4F42',
  textTertiary: '#8E7366',
  textInverse: '#F9F0DF',

  // Auspicious Antique Brass & Saffron Gold
  gold: '#C99632',
  goldDark: '#9D6E18',
  goldLight: '#ECC064',
  goldPale: '#FCE7BA',

  // Warm Temple Ivory Surfaces
  background: '#FAF3E7',
  backgroundWarm: '#F6EBDA',
  surface: '#FFFFFF',
  surfaceIvory: '#FFFDF8',
  surfaceWarm: '#F8EFE0',
  surfaceContainer: '#F2E6D3',
  surfaceContainerHigh: '#EADBC4',

  // Natural Stone & Gold Hairlines
  border: '#DFC7AE',
  borderLight: 'rgba(185, 142, 52, 0.22)',
  borderGold: 'rgba(201, 150, 50, 0.38)',
  borderActive: 'rgba(220, 107, 25, 0.55)',

  // Dark Mode (Ratri Sanctuary)
  eyesClosedBg: '#14100A',
  eyesClosedSurface: '#1D170F',
  eyesClosedCard: '#241D14',
  eyesClosedBorder: '#382E20',
  eyesClosedText: '#F6EBDA',
  eyesClosedTextMuted: '#D6BEA4',

  // Status
  success: '#2E7D4A',
  error: '#B92B27',
} as const;

export const Gradients = {
  ivoryBackdrop: ['#FCF8F0', '#F8EFE1', '#F2E4CE'] as const,
  darkBackdrop: ['#17120B', '#120E08', '#0C0905'] as const,
  saffronButton: ['#EC8226', '#D56013'] as const,
  goldAccent: ['#ECC064', '#C99632'] as const,
  ivoryDisc: ['#FFFFFF', '#FFFBF2', '#F8EEDC'] as const,
  darkDisc: ['#272016', '#1E1810', '#16110B'] as const,
} as const;

export const Typography = {
  // English Fonts
  fontPlayfair: 'PlayfairDisplay_600SemiBold',
  fontJakartaRegular: 'PlusJakartaSans_400Regular',
  fontJakartaSemiBold: 'PlusJakartaSans_600SemiBold',

  // Telugu Fonts
  fontTeluguRegular: 'NotoSansTelugu_400Regular',
  fontTeluguSemiBold: 'NotoSansTelugu_600SemiBold',
  fontTeluguBold: 'NotoSansTelugu_700Bold',

  // Devanagari (Hindi / Sanskrit) Fonts
  fontDevanagariSansRegular: 'NotoSansDevanagari_400Regular',
  fontDevanagariSansSemiBold: 'NotoSansDevanagari_600SemiBold',
  fontDevanagariSerifSemiBold: 'NotoSerifDevanagari_600SemiBold',

  // Legacy aliases
  fontSerif: 'PlayfairDisplay_600SemiBold',
  fontSans: 'PlusJakartaSans_400Regular',
  fontSansSemiBold: 'PlusJakartaSans_600SemiBold',
} as const;

/**
 * Helper to ensure Telugu, Hindi, and English text always use the authentic script font.
 * Playfair Display is kept strictly for English headings.
 */
export function getFont(
  language: Language = 'en',
  variant: 'heading' | 'body' | 'bold' = 'body'
): string {
  if (language === 'te') {
    if (variant === 'heading') return Typography.fontTeluguSemiBold;
    if (variant === 'bold') return Typography.fontTeluguBold;
    return Typography.fontTeluguRegular;
  }

  if (language === 'hi') {
    if (variant === 'heading') return Typography.fontDevanagariSerifSemiBold;
    if (variant === 'bold') return Typography.fontDevanagariSansSemiBold;
    return Typography.fontDevanagariSansRegular;
  }

  // English default
  if (variant === 'heading') return Typography.fontPlayfair;
  if (variant === 'bold') return Typography.fontJakartaSemiBold;
  return Typography.fontJakartaRegular;
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const Radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

export const Shadows = {
  diya: {
    shadowColor: '#3E150D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  saffronGlow: {
    shadowColor: '#DC6B19',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 5,
  },
  subtle: {
    shadowColor: '#3E150D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;
