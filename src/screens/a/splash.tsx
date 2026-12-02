// 1. Splash
import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Colors, Radius } from '@/constants/theme';

export default function SplashScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <Text style={styles.logo} accessibilityLabel="Chomp avocado logo">
            🥑
          </Text>
          <Text style={styles.wordmark}>chomp</Text>
          <Text style={styles.tagline}>Discover real local food, together</Text>
        </View>

        <View style={styles.actions}>
          <Button
            label="Explore Food Near You"
            variant="inverse"
            style={styles.pill}
            onPress={() => router.push('/home')}
          />
          <View style={styles.row}>
            <PillButton icon="👤" label="User Sign In" onPress={() => router.push('/sign-in')} />
            <PillButton
              icon="🏪"
              label="Business Sign In"
              onPress={() => router.push('/business/sign-in')}
            />
          </View>
        </View>

        <Link href="/create-account" style={styles.footerLink}>
          New to Chomp? Create an account →
        </Link>
      </View>
    </SafeAreaView>
  );
}

function PillButton({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.8 }]}>
      <Text style={styles.secondaryIcon}>{icon}</Text>
      <Text style={styles.secondaryLabel} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.orange },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 368,
  },
  brand: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 64, marginBottom: 8 },
  wordmark: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: -1,
    marginBottom: 8,
  },
  tagline: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.95)' },
  actions: { width: '100%', gap: 14 },
  pill: { borderRadius: Radius.pill, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' },
  row: { flexDirection: 'row', gap: 12 },
  secondary: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  secondaryIcon: { fontSize: 14 },
  secondaryLabel: { color: Colors.white, fontWeight: '700', fontSize: 13, flexShrink: 1 },
  footerLink: {
    marginTop: 24,
    color: Colors.white,
    fontSize: 12.5,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
