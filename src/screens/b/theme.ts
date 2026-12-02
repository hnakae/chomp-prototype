import { StyleSheet } from 'react-native';

/** Design B tokens, from the Stitch "(iOS)" screens' Tailwind config. */
export const B = {
  primary: '#A63C00',
  primaryContainer: '#FF6000',
  accent: '#FF6B00',
  primaryFixed: '#FFDBCE',
  primaryFixedDim: '#FFB598',
  onPrimaryFixed: '#370E00',
  onPrimaryFixedVariant: '#7E2C00',
  onPrimaryContainer: '#531A00',

  secondary: '#006E28',
  secondaryContainer: '#6FFB85',
  secondaryFixed: '#72FE88',
  onSecondaryContainer: '#00732A',
  onSecondaryFixed: '#002107',

  tertiary: '#4F4CCD',
  tertiaryContainer: '#8787FF',
  tertiaryFixed: '#E2DFFF',
  onTertiaryContainer: '#17019C',

  surface: '#FAF9FE',
  lowest: '#FFFFFF',
  low: '#F4F3F8',
  container: '#EEEDF3',
  high: '#E9E7ED',
  highest: '#E3E2E7',
  dim: '#DAD9DF',
  onSurface: '#1A1B1F',
  onSurfaceVariant: '#5B4137',
  outline: '#8F7065',
  outlineVariant: '#E3BFB1',

  grouped: '#F2F2F7',
  citrusFill: 'rgba(255,96,0,0.12)',
  separator: 'rgba(60,60,67,0.29)',
  dark1: '#1C1C1E',
  dark2: '#2C2C2E',
  error: '#BA1A1A',
  inverseSurface: '#2F3034',
  white: '#FFFFFF',
} as const;

/** iOS text styles used throughout Design B. */
export const T = StyleSheet.create({
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: 0.37 },
  title1: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: 0.36 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.26 },
  title3: { fontSize: 20, lineHeight: 25, fontWeight: '600', letterSpacing: -0.45 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.43 },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400', letterSpacing: -0.43 },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: '400', letterSpacing: -0.32 },
  subheadline: { fontSize: 15, lineHeight: 20, fontWeight: '400', letterSpacing: -0.24 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: -0.08 },
  caption1: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  caption2: { fontSize: 11, lineHeight: 13, fontWeight: '600', letterSpacing: 0.06 },
});

export const shadowSm = '0 1px 2px rgba(0,0,0,0.06)';
export const shadowMd = '0 4px 10px rgba(0,0,0,0.08)';
