import { useColorScheme } from '@/components/useColorScheme';
import { useApp } from '@/src/context/AppContext';
import { TranslationKey } from '@/src/i18n/translations';
import { ThemePreference } from '@/src/types/models';

export interface AppPalette {
  isDark: boolean;
  background: string;
  card: string;
  cardSecondary: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  income: string;
  expense: string;
  danger: string;
}

const LIGHT_PALETTE: AppPalette = {
  isDark: false,
  background: '#F3F5F9',
  card: '#FFFFFF',
  cardSecondary: '#EEF2F7',
  text: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  primary: '#2563EB',
  income: '#16A34A',
  expense: '#EF4444',
  danger: '#DC2626',
};

const DARK_PALETTE: AppPalette = {
  isDark: true,
  background: '#0B0F17',
  card: '#151B26',
  cardSecondary: '#1E2636',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  border: '#263042',
  primary: '#3B82F6',
  income: '#22C55E',
  expense: '#F87171',
  danger: '#EF4444',
};

const NAMED_PALETTES: Record<Exclude<ThemePreference, 'system'>, AppPalette> = {
  light: LIGHT_PALETTE,
  dark: DARK_PALETTE,
  emerald: {
    isDark: false,
    background: '#ECFDF5',
    card: '#FFFFFF',
    cardSecondary: '#D1FAE5',
    text: '#064E3B',
    textSecondary: '#047857',
    border: '#A7F3D0',
    primary: '#059669',
    income: '#16A34A',
    expense: '#E11D48',
    danger: '#BE123C',
  },
  sunset: {
    isDark: false,
    background: '#FFF7ED',
    card: '#FFFFFF',
    cardSecondary: '#FFEDD5',
    text: '#431407',
    textSecondary: '#9A3412',
    border: '#FED7AA',
    primary: '#EA580C',
    income: '#16A34A',
    expense: '#DC2626',
    danger: '#B91C1C',
  },
  rose: {
    isDark: false,
    background: '#FDF2F8',
    card: '#FFFFFF',
    cardSecondary: '#FCE7F3',
    text: '#500724',
    textSecondary: '#9D174D',
    border: '#FBCFE8',
    primary: '#EC4899',
    income: '#16A34A',
    expense: '#E11D48',
    danger: '#BE123C',
  },
  ocean: {
    isDark: true,
    background: '#042F2E',
    card: '#0F3D3C',
    cardSecondary: '#115E59',
    text: '#F0FDFA',
    textSecondary: '#99F6E4',
    border: '#134E4A',
    primary: '#14B8A6',
    income: '#4ADE80',
    expense: '#FB7185',
    danger: '#F43F5E',
  },
  lavender: {
    isDark: true,
    background: '#130D24',
    card: '#1E1635',
    cardSecondary: '#2E2252',
    text: '#F5F3FF',
    textSecondary: '#C4B5FD',
    border: '#3B2C66',
    primary: '#A855F7',
    income: '#4ADE80',
    expense: '#FB7185',
    danger: '#F43F5E',
  },
};

export const THEME_OPTIONS: Array<{
  code: ThemePreference;
  labelKey: TranslationKey;
  bgPreview: string;
  accentPreview: string;
}> = [
  { code: 'system', labelKey: 'theme_system', bgPreview: '#94A3B8', accentPreview: '#2563EB' },
  { code: 'light', labelKey: 'theme_light', bgPreview: '#F3F5F9', accentPreview: '#2563EB' },
  { code: 'dark', labelKey: 'theme_dark', bgPreview: '#0B0F17', accentPreview: '#3B82F6' },
  { code: 'emerald', labelKey: 'theme_emerald', bgPreview: '#ECFDF5', accentPreview: '#059669' },
  { code: 'sunset', labelKey: 'theme_sunset', bgPreview: '#FFF7ED', accentPreview: '#EA580C' },
  { code: 'rose', labelKey: 'theme_rose', bgPreview: '#FDF2F8', accentPreview: '#EC4899' },
  { code: 'ocean', labelKey: 'theme_ocean', bgPreview: '#042F2E', accentPreview: '#14B8A6' },
  { code: 'lavender', labelKey: 'theme_lavender', bgPreview: '#130D24', accentPreview: '#A855F7' },
];

export function useAppPalette(): AppPalette {
  const systemScheme = useColorScheme();
  const { theme } = useApp();

  if (theme === 'system') {
    return systemScheme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  }
  return NAMED_PALETTES[theme] ?? LIGHT_PALETTE;
}
