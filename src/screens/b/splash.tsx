// 1. Splash — Design B
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { bImages } from '@/data/mock-b';

import { B, T } from './theme';

const CHIPS = ['🥟 Hidden Dim Sum', '🌮 Late-Night Tacos', '🍜 Hand-pulled'];
const MOSAIC = [
  { image: bImages.splashTacos, label: 'East Bay Street Tacos' },
  { image: bImages.splashBurger, label: 'Smash Bros Pop-up' },
  { image: bImages.splashDumplings, label: 'Dumpling Alley' },
];

export default function SplashB() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={[styles.glow, styles.glowTop]} />
      <View style={[styles.glow, styles.glowRight]} />
      <View style={[styles.glow, styles.glowBottom]} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={[styles.floatPill, styles.floatPillLeft]}>
            <View style={styles.liveDot} />
            <Text style={[T.caption2, { color: B.onSurface }]}>🔥 42 Trending</Text>
          </View>
          <View style={[styles.floatPill, styles.floatPillRight]}>
            <Icon name="star" size={14} color={B.primary} />
            <Text style={[T.caption2, { color: B.onSurface }]}>4.9 Neighborhood Gem</Text>
          </View>
          <View style={styles.appIcon}>
            <View style={styles.appIconInner}>
              <Text style={styles.avocado}>🥑</Text>
            </View>
          </View>
        </View>

        <View style={styles.brand}>
          <View style={styles.wordmarkRow}>
            <Text style={styles.wordmark}>chomp</Text>
            <View style={styles.wordmarkDot} />
          </View>
          <Text style={[T.subheadline, styles.tagline]}>Discover real local food, together.</Text>
          <View style={styles.chips}>
            {CHIPS.map((c) => (
              <Text key={c} style={[T.caption1, styles.chip]}>
                {c}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.mosaic}>
          {MOSAIC.map((m) => (
            <View key={m.label} style={styles.tile}>
              <Image source={m.image} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
              <View style={styles.tileScrim} />
              <Text style={[T.caption2, styles.tileLabel]} numberOfLines={1}>
                {m.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/home')}
            style={({ pressed }) => [styles.explore, pressed && styles.pressed]}>
            <Icon name="explore" size={22} color={B.primary} />
            <Text style={[T.headline, { color: B.primaryContainer, fontWeight: '700' }]}>
              Explore Food Near You
            </Text>
          </Pressable>
          <View style={styles.row}>
            <GlassPill icon="person" label="Diner Sign In" onPress={() => router.push('/sign-in')} />
            <GlassPill
              icon="storefront"
              label="Kitchen Sign In"
              onPress={() => router.push('/business/sign-in')}
            />
          </View>
          <Pressable accessibilityRole="link" onPress={() => router.push('/create-account')} style={styles.footer}>
            <Text style={[T.footnote, { color: 'rgba(255,255,255,0.9)' }]}>
              New to Chomp? <Text style={styles.footerLink}>Create an account</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function GlassPill({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.glass, pressed && styles.pressed]}>
      <Icon name={icon} size={19} color="rgba(255,255,255,0.9)" />
      <Text style={[T.subheadline, { color: B.white, fontWeight: '600' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundImage: 'linear-gradient(180deg, #FF6000 0%, #FF5500 50%, #E04B00 100%)',
    backgroundColor: '#FF5500',
  },
  glow: { position: 'absolute', borderRadius: 999 },
  glowTop: {
    top: -96,
    left: -80,
    width: 320,
    height: 320,
    backgroundImage: 'radial-gradient(circle, rgba(255,181,152,0.35) 0%, rgba(255,181,152,0) 70%)',
  },
  glowRight: {
    top: '33%',
    right: -112,
    width: 384,
    height: 384,
    backgroundImage: 'radial-gradient(circle, rgba(255,162,0,0.28) 0%, rgba(255,162,0,0) 70%)',
  },
  glowBottom: {
    bottom: 40,
    left: -64,
    width: 288,
    height: 288,
    backgroundImage: 'radial-gradient(circle, rgba(114,254,136,0.18) 0%, rgba(114,254,136,0) 70%)',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  hero: { alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  heroGlow: {
    position: 'absolute',
    width: 192,
    height: 192,
    borderRadius: 96,
    backgroundImage: 'radial-gradient(circle, rgba(255,162,0,0.45) 0%, rgba(255,162,0,0) 70%)',
  },
  floatPill: {
    position: 'absolute',
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    boxShadow: '0 6px 14px rgba(0,0,0,0.15)',
  },
  floatPillLeft: { top: -8, left: -28, transform: [{ rotate: '-6deg' }] },
  floatPillRight: { bottom: -12, right: -28, transform: [{ rotate: '6deg' }] },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: B.secondary },
  appIcon: {
    width: 144,
    height: 144,
    borderRadius: 34,
    padding: 10,
    backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FE 50%, #F4F3F8 100%)',
    boxShadow: '0 20px 45px rgba(83,26,0,0.35)',
  },
  appIconInner: {
    flex: 1,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: 'linear-gradient(180deg, #EBFDEE 0%, #D5F9D9 100%)',
  },
  avocado: { fontSize: 72, transform: [{ rotate: '-12deg' }] },
  brand: { alignItems: 'center', marginTop: 24, marginBottom: 28 },
  wordmarkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  wordmark: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: '800',
    color: B.white,
    letterSpacing: -0.8,
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowRadius: 12,
    textShadowOffset: { width: 0, height: 2 },
  },
  wordmarkDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: B.secondaryContainer, marginTop: 10 },
  tagline: { color: 'rgba(255,255,255,0.9)', fontWeight: '500', marginTop: 4, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 16 },
  chip: {
    color: B.white,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  mosaic: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    padding: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginBottom: 32,
  },
  tile: { flex: 1, height: 80, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end', padding: 6 },
  tileScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)',
  },
  tileLabel: { color: B.white },
  actions: { width: '100%', gap: 14 },
  explore: {
    height: 54,
    borderRadius: 999,
    backgroundColor: B.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    boxShadow: '0 8px 24px rgba(83,26,0,0.22)',
  },
  row: { flexDirection: 'row', gap: 12 },
  glass: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.92 },
  footer: { alignItems: 'center', paddingTop: 8 },
  footerLink: { fontWeight: '600', textDecorationLine: 'underline' },
});
