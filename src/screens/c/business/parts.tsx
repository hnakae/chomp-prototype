// Shared pieces for the Design C business screens (Design B visuals).
import { Redirect, router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useOwnerAuth } from '@/auth/session';
import { Icon, type IconName } from '@/components/icon';
import type { Pass, User } from '@/db/queries';
import { formatWhen } from '@/lib/format';
import { B, T, shadowSm } from '@/screens/b/theme';
import { Card, Separator } from '@/screens/b/ui';

/** Renders `children` for the signed-in owner, or sends a guest to Business Sign In. */
export function OwnerOnly({ children }: { children: (owner: User & { restaurant_id: string }) => ReactNode }) {
  const { user, ready } = useOwnerAuth();
  if (!ready) return null;
  if (!user) return <Redirect href="/business/sign-in" />;
  // Signed in, but the page was never launched (e.g. the app closed after confirming the email).
  if (!user.restaurant_id) return <Redirect href="/business/signup/details" />;
  return <>{children(user as User & { restaurant_id: string })}</>;
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

/** "Alex Rivera" -> "Alex R." (how the dashboard shows diners). */
export const shortName = (name: string) => {
  const [first, last] = name.split(/\s+/);
  return last ? `${first} ${last[0]}.` : first;
};

export const openVerify = (passId: string) => router.push({ pathname: '/business/verify/[id]', params: { id: passId } });

/** Green "● Live" pill: the screen updates by itself as the other phone acts. */
export function LivePill() {
  return (
    <View style={styles.live} accessibilityLabel="Updates live">
      <View style={styles.liveDot} />
      <Text style={[T.caption2, { color: B.secondary, fontWeight: '700' }]}>LIVE</Text>
    </View>
  );
}

export function Metric({ icon, color, value, label }: { icon: IconName; color: string; value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <View style={styles.metricTop}>
        <Icon name={icon} size={16} color={color} />
        <Text style={[T.title2, { color: B.onSurface }]}>{value}</Text>
      </View>
      <Text style={[T.caption2, { color: B.onSurfaceVariant, letterSpacing: 0.4, textAlign: 'center' }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

export function MetricRow({ children }: { children: ReactNode }) {
  return <View style={styles.metrics}>{children}</View>;
}

/** Passes diners saved for this restaurant that haven't been scanned yet. */
export function WaitingPasses({ passes, empty }: { passes: Pass[]; empty: string }) {
  if (passes.length === 0) {
    return (
      <Card style={styles.emptyCard}>
        <Icon name="qr_code" size={26} color={B.outline} />
        <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>{empty}</Text>
      </Card>
    );
  }
  return (
    <Card style={{ borderRadius: 16, overflow: 'hidden' }}>
      {passes.map((p, i) => (
        <View key={p.id}>
          {i > 0 && <Separator inset={68} />}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Verify ${p.user_name}'s pass for ${p.dish_name}`}
            onPress={() => openVerify(p.id)}
            style={({ pressed }) => [styles.passRow, pressed && { backgroundColor: B.low }]}>
            <View style={styles.passAvatar}>
              <Text style={[T.headline, { color: B.primaryContainer }]}>{initials(p.user_name)}</Text>
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
                {p.user_name}
              </Text>
              <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
                Came for <Text style={{ color: B.onSurface, fontWeight: '600' }}>{p.dish_name}</Text> · {formatWhen(p.created_at)}
              </Text>
              <Text style={[T.caption2, styles.code]}>{p.code}</Text>
            </View>
            <View style={styles.verifyChip}>
              <Text style={[T.caption1, { color: B.white, fontWeight: '700' }]}>Verify</Text>
            </View>
          </Pressable>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  live: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0,110,40,0.1)',
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: B.secondary },
  metrics: { flexDirection: 'row', gap: 8, padding: 6, borderRadius: 16, backgroundColor: B.high },
  metric: {
    flex: 1,
    backgroundColor: B.lowest,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    boxShadow: shadowSm,
  },
  metricTop: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  emptyCard: { padding: 18, alignItems: 'center', gap: 8, borderRadius: 16 },
  passRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  passAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: { color: B.outline, letterSpacing: 1.2, fontWeight: '700', marginTop: 2 },
  verifyChip: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: B.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
