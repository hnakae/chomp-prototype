// 2. Create Account — Design B
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';

import { B, T } from './theme';
import { goBack } from './ui';

export default function CreateAccountB() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.topRow}>
          <Pressable accessibilityRole="button" onPress={() => goBack()} hitSlop={8} style={styles.back}>
            <Icon name="arrow_back_ios_new" size={20} color={B.white} />
            <Text style={[T.body, { color: B.white, fontWeight: '500' }]}>Back</Text>
          </Pressable>
          <View style={styles.leafBadge}>
            <Icon name="eco" size={24} color={B.white} />
          </View>
          <View style={{ width: 64 }} />
        </View>

        <View style={styles.intro}>
          <Text style={[T.caption1, styles.stepPill]}>Step 1 of 2</Text>
          <Text style={[T.largeTitle, { color: B.white }]}>Join Chomp</Text>
          <Text style={[T.subheadline, { color: B.primaryFixed }]}>Are you a food lover or a local business?</Text>
        </View>

        <View style={{ gap: 12 }}>
          <RoleCard
            icon="restaurant"
            iconColor={B.tertiary}
            tileBg="rgba(135,135,255,0.18)"
            accentIcon="favorite"
            accentBg={B.primaryContainer}
            title="I'm a Food Lover"
            tag="Popular"
            body="Discover spots, build lists, follow restaurants & share bites."
            onPress={() => router.push('/sign-in')}
          />
          <RoleCard
            icon="storefront"
            iconColor={B.secondary}
            tileBg="rgba(111,251,133,0.22)"
            accentIcon="verified"
            accentBg={B.secondary}
            title="I'm a Business Owner"
            body="Create your page, post fresh updates, grow your community."
            onPress={() => router.push('/business/signup/details')}
          />
        </View>

        <View style={styles.proof}>
          <View style={styles.proofLeft}>
            <View style={styles.faces}>
              {[
                ['🍔', B.primaryFixed],
                ['🌮', B.secondaryFixed],
                ['🍜', B.tertiaryFixed],
              ].map(([emoji, bg], i) => (
                <View key={emoji} style={[styles.face, { backgroundColor: bg, marginLeft: i === 0 ? 0 : -8 }]}>
                  <Text style={{ fontSize: 10 }}>{emoji}</Text>
                </View>
              ))}
            </View>
            <Text style={[T.footnote, { color: B.white }]}>Joined by 14,000+ local foodies</Text>
          </View>
          <Icon name="local_fire_department" size={18} color="rgba(255,255,255,0.8)" />
        </View>

        <View style={styles.footer}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/sign-in')} style={styles.loginLink}>
            <Text style={[T.subheadline, { color: B.white, fontWeight: '500' }]}>
              ← Already have an account? Log in
            </Text>
          </Pressable>
          <Text style={[T.caption2, styles.legal]}>
            By continuing you agree to Chomp&apos;s Community Guidelines & Fresh Eats Policy.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function RoleCard(props: {
  icon: IconName;
  iconColor: string;
  tileBg: string;
  accentIcon: IconName;
  accentBg: string;
  title: string;
  tag?: string;
  body: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.title}
      onPress={props.onPress}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.98 }] }]}>
      <View style={[styles.tile, { backgroundColor: props.tileBg }]}>
        <Icon name={props.icon} size={28} color={props.iconColor} />
        <View style={[styles.tileAccent, { backgroundColor: props.accentBg }]}>
          <Icon name={props.accentIcon} size={10} color={B.white} />
        </View>
      </View>
      <View style={styles.cardText}>
        <View style={styles.cardTitleRow}>
          <Text style={[T.headline, { color: B.onSurface }]}>{props.title}</Text>
          {props.tag && <Text style={styles.tag}>{props.tag.toUpperCase()}</Text>}
        </View>
        <Text style={[T.subheadline, { color: B.onSurfaceVariant, marginTop: 2 }]} numberOfLines={2}>
          {props.body}
        </Text>
      </View>
      <Icon name="chevron_right" size={22} color={B.dim} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: B.primaryContainer,
    backgroundImage: 'linear-gradient(180deg, #FF6000 0%, #FF6B00 50%, #A63C00 100%)',
  },
  content: { paddingHorizontal: 16, width: '100%', maxWidth: 480, alignSelf: 'center', flexGrow: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  back: { flexDirection: 'row', alignItems: 'center', width: 64 },
  leafBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  intro: { gap: 4, marginTop: 8, marginBottom: 24, paddingHorizontal: 4 },
  stepPill: {
    alignSelf: 'flex-start',
    color: B.white,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: '600',
    marginBottom: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 22,
    backgroundColor: B.lowest,
    boxShadow: '0 12px 24px rgba(83,26,0,0.12)',
  },
  tile: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  tileAccent: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1, marginLeft: 12, marginRight: 8 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  tag: {
    fontSize: 10,
    fontWeight: '700',
    color: B.primary,
    backgroundColor: B.citrusFill,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  proof: {
    marginTop: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  proofLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  faces: { flexDirection: 'row' },
  face: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: B.primaryContainer,
  },
  footer: { marginTop: 24, alignItems: 'center', gap: 12 },
  loginLink: { paddingVertical: 4 },
  legal: { color: 'rgba(255,255,255,0.7)', textAlign: 'center', maxWidth: 300, lineHeight: 17 },
});
