/**
 * Design tokens from Stitch HTML/Tailwind (PriceTrack app).
 * primary, backgrounds, and semantic colors.
 */

import { Platform } from 'react-native';

// Tailwind config from Stitch
export const AppColors = {
  primary: '#2b8cee',
  primaryDark: '#2563eb', // blue-600 hover
  backgroundLight: '#f6f7f8',
  backgroundDark: '#101922',
  neutralSurface: '#ffffff',
  neutralSurfaceDark: '#1e293b',
  cardLight: '#ffffff',
  cardDark: '#1c2127',
  cardDarkAlt: '#111418',
  borderLight: '#e2e8f0',
  borderDark: '#283039',
  borderSlate: '#334155',
  slate100: '#f1f5f9',
  slate200: '#e2e8f0',
  slate300: '#cbd5e1',
  slate400: '#94a3b8',
  slate500: '#64748b',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1e293b',
  slate900: '#0f172a',
  textMuted: '#9dabb9',
  textMutedDark: '#576471',
  green: '#22c55e',
  greenBg: 'rgba(34, 197, 94, 0.1)',
  red: '#ef4444',
  redBg: 'rgba(239, 68, 68, 0.1)',
  blue: '#3b82f6',
  zepto: '#4a148c',
  blinkit: '#ecc94b',
  amazon: '#1e293b',
  flipkart: '#2874f0',
} as const;

const tintColorLight = AppColors.primary;
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#0f172a',
    textSecondary: AppColors.slate500,
    background: AppColors.backgroundLight,
    tint: tintColorLight,
    icon: AppColors.slate500,
    tabIconDefault: AppColors.slate400,
    tabIconSelected: tintColorLight,
    card: AppColors.cardLight,
    border: AppColors.borderLight,
  },
  dark: {
    text: '#f1f5f9',
    textSecondary: AppColors.textMuted,
    background: AppColors.backgroundDark,
    tint: tintColorDark,
    icon: AppColors.textMuted,
    tabIconDefault: AppColors.textMuted,
    tabIconSelected: tintColorDark,
    card: AppColors.cardDark,
    border: AppColors.borderDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});
