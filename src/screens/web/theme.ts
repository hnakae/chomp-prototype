import { StyleSheet, useWindowDimensions } from 'react-native';

/** Web design tokens, from the Stitch "(Web)" screens' Tailwind config. */
export const W = {
  primary: '#A04100',
  primaryContainer: '#FF6B00',
  onPrimaryContainer: '#572000',
  primaryFixed: '#FFDBCC',
  primaryFixedDim: '#FFB693',
  onPrimaryFixed: '#351000',
  secondary: '#446900',
  secondaryContainer: '#C3F27C',
  onSecondaryContainer: '#496F00',
  tertiary: '#5847D2',
  tertiaryFixed: '#E4DFFF',
  onTertiaryFixed: '#160066',
  surface: '#F7F9FF',
  lowest: '#FFFFFF',
  low: '#F1F4F9',
  container: '#EBEEF3',
  high: '#E5E8EE',
  highest: '#E0E3E8',
  onSurface: '#181C20',
  onSurfaceVariant: '#5A4136',
  outline: '#8E7164',
  outlineVariant: '#E2BFB0',
  inverseSurface: '#2D3135',
  inverseOnSurface: '#EEF1F6',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  white: '#FFFFFF',
} as const;

/** Radii from the design: DEFAULT 1rem, lg 2rem, xl 3rem. */
export const R = { sm: 16, lg: 32, xl: 48, pill: 999 } as const;

/** Plus Jakarta Sans weights are separate font files, so each style names its file. */
export const F = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const T = StyleSheet.create({
  displayLg: { fontFamily: F.extrabold, fontSize: 34, lineHeight: 42, letterSpacing: -0.68 },
  headlineLg: { fontFamily: F.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.26 },
  headlineMd: { fontFamily: F.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  headlineSm: { fontFamily: F.semibold, fontSize: 17, lineHeight: 22 },
  labelLg: { fontFamily: F.semibold, fontSize: 15, lineHeight: 20 },
  labelMd: { fontFamily: F.semibold, fontSize: 13, lineHeight: 16 },
  labelSm: { fontFamily: F.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.22 },
  bodyLg: { fontFamily: F.regular, fontSize: 16, lineHeight: 22 },
  bodyMd: { fontFamily: F.regular, fontSize: 14, lineHeight: 20 },
  bodySm: { fontFamily: F.regular, fontSize: 13, lineHeight: 18 },
});

export const shadowSm = '0 1px 3px rgba(0,0,0,0.06)';
export const shadowMd = '0 4px 12px rgba(0,0,0,0.08)';
export const shadowXl = '0 20px 40px rgba(0,0,0,0.15)';

/** Tailwind-style breakpoints so the desktop layouts collapse gracefully on narrow windows. */
export function useBreakpoints() {
  const { width } = useWindowDimensions();
  return { sm: width >= 640, md: width >= 768, lg: width >= 1024 };
}
