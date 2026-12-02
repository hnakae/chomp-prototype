/**
 * Chomp design tokens, extracted from the Stitch designs.
 */

export const Colors = {
  orange: '#F57C1F',
  orangePressed: '#D96312',
  orangeDeep: '#E66A17',
  orangeTint: '#FFF4EC',
  orangeChipText: '#D96012',
  white: '#FFFFFF',
  black: '#000000',

  text: '#111827',
  textBody: '#1F2937',
  textMuted: '#6B7280',
  textSubtle: '#9CA3AF',

  surface: '#FFFFFF',
  surfaceMuted: '#F4F4F5',
  border: '#E5E7EB',
  divider: '#F3F4F6',
  dashed: '#D1D5DB',

  userBlue: '#1D74D8',
  danger: '#EF4444',
  purple: '#9333EA',
  fireRed: '#EA580C',

  // Business sign-in (dark)
  darkBg: '#181818',
  darkField: '#2A2A2A',
  darkBorder: '#3E3E3E',
  darkMuted: '#9E9E9E',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;
