// 2. Create Account
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Radius } from '@/constants/theme';

export default function CreateAccountScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>🥑</Text>
          <Text style={styles.title}>Join Chomp</Text>
          <Text style={styles.subtitle}>Are you a food lover or a local business?</Text>
        </View>

        <View style={styles.cards}>
          <AccountCard
            icon="👤"
            title="I'm a Food Lover"
            body="Discover spots, build lists, follow restaurants"
            onPress={() => router.push('/sign-in')}
          />
          <AccountCard
            icon="🏪"
            title="I'm a Business Owner"
            body="Create your page, post updates, grow your community"
            onPress={() => router.push('/business/signup/details')}
          />
        </View>

        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function AccountCard(props: { icon: string; title: string; body: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={props.onPress}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.98 }] }]}>
      <Text style={styles.cardIcon}>{props.icon}</Text>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>{props.title}</Text>
        <Text style={styles.cardBody}>{props.body}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.orange },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
  },
  header: { alignItems: 'center', marginBottom: 28 },
  logo: { fontSize: 48, marginBottom: 12 },
  title: { color: Colors.white, fontSize: 26, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { color: 'rgba(255,255,255,0.95)', fontSize: 13, fontWeight: '500', marginTop: 8 },
  cards: { width: '100%', gap: 16 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
  },
  cardIcon: { fontSize: 34, width: 44, textAlign: 'center' },
  cardText: { flex: 1 },
  cardTitle: { color: '#1A1A1A', fontWeight: '700', fontSize: 15 },
  cardBody: { color: Colors.textMuted, fontSize: 12, marginTop: 2, lineHeight: 16 },
  back: { color: Colors.white, fontSize: 13, fontWeight: '500', marginTop: 28 },
});
