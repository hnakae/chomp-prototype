// 1. Splash — Web
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';

import { OrangeStage } from './shell';
import { R, T, W, shadowXl } from './theme';

export default function SplashWeb() {
  return (
    <OrangeStage>
      <View style={styles.content}>
        <View style={styles.logo}>
          <Text style={{ fontSize: 52 }}>🥑</Text>
        </View>
        <Text style={[T.displayLg, styles.white, { marginBottom: 12 }]}>chomp</Text>
        <Text style={[T.headlineMd, styles.tagline]}>Discover real local food, together</Text>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/home')}
            style={({ hovered, pressed }) => [styles.explore, (hovered || pressed) && { transform: [{ scale: 1.02 }] }]}>
            <Icon name="explore" size={20} color={W.primaryContainer} />
            <Text style={[T.labelLg, { color: W.primaryContainer }]}>Explore Food Near You</Text>
          </Pressable>
          <View style={styles.row}>
            <GlassButton icon="person" label="User Sign In" onPress={() => router.push('/sign-in')} />
            <GlassButton icon="storefront" label="Business Sign In" onPress={() => router.push('/business/sign-in')} />
          </View>
        </View>

        <Pressable accessibilityRole="link" onPress={() => router.push('/create-account')} style={{ marginTop: 40 }}>
          <Text style={[T.bodyMd, { color: 'rgba(255,255,255,0.9)' }]}>
            New to Chomp? <Text style={[T.labelLg, styles.underline]}>Create an account</Text> →
          </Text>
        </Pressable>
      </View>
    </OrangeStage>
  );
}

function GlassButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ hovered }) => [styles.glass, hovered && { backgroundColor: 'rgba(255,255,255,0.3)' }]}>
      <Icon name={icon} size={18} color={W.white} />
      <Text style={[T.labelLg, styles.white]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', width: '100%', maxWidth: 576, zIndex: 1 },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    boxShadow: shadowXl,
  },
  white: { color: W.white },
  tagline: { color: 'rgba(255,255,255,0.9)', marginBottom: 48, textAlign: 'center' },
  actions: { width: '100%', maxWidth: 384, gap: 16 },
  explore: {
    height: 56,
    borderRadius: R.pill,
    backgroundColor: W.lowest,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: shadowXl,
  },
  row: { flexDirection: 'row', gap: 12 },
  glass: {
    flex: 1,
    height: 48,
    borderRadius: R.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
  underline: { color: W.white, textDecorationLine: 'underline' },
});
