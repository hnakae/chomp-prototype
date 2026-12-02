// 2. Create Account — Web
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';

import { OrangeStage } from './shell';
import { R, T, W, shadowXl, useBreakpoints } from './theme';

export default function CreateAccountWeb() {
  const { md } = useBreakpoints();

  return (
    <OrangeStage>
      <View style={styles.content}>
        <View style={styles.logo}>
          <Text style={{ fontSize: 44 }}>🥑</Text>
        </View>
        <Text style={[T.displayLg, { color: W.white, textAlign: 'center', marginBottom: 12 }]}>Join Chomp</Text>
        <Text style={[T.bodyLg, { color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginBottom: 40 }]}>
          Are you a food lover or a local business?
        </Text>

        <View style={[styles.cards, { flexDirection: md ? 'row' : 'column' }]}>
          <RoleCard
            icon="restaurant"
            tileBg={W.primaryFixed}
            iconColor={W.primary}
            title="I’m a Food Lover"
            body="Discover spots, build lists, follow restaurants"
            cta="Get started"
            onPress={() => router.push('/sign-in')}
          />
          <RoleCard
            icon="storefront"
            tileBg={W.secondaryContainer}
            iconColor={W.onSecondaryContainer}
            title="I’m a Business Owner"
            body="Create your page, post updates, grow your community"
            cta="Claim your spot"
            onPress={() => router.push('/business/signup/details')}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ hovered }) => [styles.back, hovered && { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
          <Text style={[T.labelLg, { color: W.white }]}>← Back</Text>
        </Pressable>
      </View>
    </OrangeStage>
  );
}

function RoleCard(props: {
  icon: IconName;
  tileBg: string;
  iconColor: string;
  title: string;
  body: string;
  cta: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.title}
      onPress={props.onPress}
      style={({ hovered }) => [styles.card, hovered && { transform: [{ translateY: -4 }] }]}>
      <View>
        <View style={[styles.tile, { backgroundColor: props.tileBg }]}>
          <Icon name={props.icon} size={28} color={props.iconColor} />
        </View>
        <Text style={[T.headlineMd, { color: W.onSurface, marginBottom: 8 }]}>{props.title}</Text>
        <Text style={[T.bodyMd, { color: W.onSurfaceVariant, marginBottom: 24 }]}>{props.body}</Text>
      </View>
      <View style={styles.cta}>
        <Text style={[T.labelLg, { color: W.primaryContainer }]}>{props.cta}</Text>
        <Icon name="arrow_forward" size={18} color={W.primaryContainer} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 768, alignItems: 'center', zIndex: 1 },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  cards: { width: '100%', gap: 24, marginBottom: 40 },
  card: {
    flex: 1,
    backgroundColor: W.lowest,
    borderRadius: R.lg,
    padding: 32,
    justifyContent: 'space-between',
    boxShadow: shadowXl,
  },
  tile: { width: 56, height: 56, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: R.pill, backgroundColor: 'rgba(255,255,255,0.15)' },
});
