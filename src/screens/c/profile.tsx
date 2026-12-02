// User Profile — Design C: Design B profile with the diner's saved QR passes and ratings.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { signOut, useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { QRCode } from '@/components/qr-code';
import { StarRow } from '@/components/stars';
import { showToast } from '@/components/toast';
import { useDbQuery } from '@/db/client';
import { listMyReviews, listPasses, resetDemoData, type MyReview, type Pass, type User } from '@/db/queries';
import { formatWhen } from '@/lib/format';
import { B, T, shadowSm } from '@/screens/b/theme';
import { Card, SectionLabel, Separator, TabHeader } from '@/screens/b/ui';

import { AvocadoLogo } from './parts';

export default function ProfileC() {
  const insets = useSafeAreaInsets();
  const { user, ready } = useAuth();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader
        title="Diner Profile"
        logo={<AvocadoLogo />}
        right={
          user ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Sign out" hitSlop={8} onPress={() => signOut()} style={styles.headerBtn}>
              <Icon name="logout" size={20} color={B.onSurfaceVariant} />
            </Pressable>
          ) : (
            <View style={styles.headerBtn} />
          )
        }
      />
      {user ? <SignedIn user={user} /> : ready ? <Guest /> : null}
    </View>
  );
}

function Guest() {
  return (
    <View style={styles.guest}>
      <Text style={{ fontSize: 56 }}>🥑</Text>
      <Text style={[T.title2, { color: B.onSurface, textAlign: 'center' }]}>Your Chomp profile</Text>
      <Text style={[T.subheadline, { color: B.onSurfaceVariant, textAlign: 'center', maxWidth: 300 }]}>
        Sign in to save QR passes for the dishes you want and rate everything you order.
      </Text>
      <Pressable accessibilityRole="button" onPress={() => router.push('/sign-in')} style={styles.guestBtn}>
        <Text style={[T.headline, { color: B.white }]}>Sign In</Text>
      </Pressable>
    </View>
  );
}

function SignedIn({ user }: { user: User }) {
  const passes = useDbQuery(`passes:${user.id}`, () => listPasses(user.id));
  const reviews = useDbQuery(`reviews:${user.id}`, () => listMyReviews(user.id));
  const passList = passes.data ?? [];
  const reviewList = reviews.data ?? [];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.hero}>
        <View style={styles.avatarRing}>
          {user.avatar ? <Image source={user.avatar} style={styles.avatar} contentFit="cover" accessible={false} /> : null}
        </View>
        <Text style={[T.title2, { color: B.onSurface }]}>{user.name}</Text>
        <View style={styles.handleRow}>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{user.handle} •</Text>
          <Icon name="location_on" size={15} color={B.primaryContainer} />
          <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{user.city}</Text>
        </View>
        <Card style={styles.stats}>
          <Stat value={String(passList.length)} label="QR Passes" accent />
          <Stat value={String(reviewList.length)} label="Ratings" />
          <Stat value="134" label="Followers" />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel>My Chomp Passes</SectionLabel>
        {passList.length === 0 && !passes.loading ? (
          <Card style={styles.emptyCard}>
            <Icon name="qr_code" size={28} color={B.primaryContainer} />
            <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600', textAlign: 'center' }]}>No passes yet</Text>
            <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
              Search for a dish, pick the best-rated spot and tap “Get QR pass”. Show it at the counter so the restaurant can
              verify what you bought.
            </Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/search')} style={styles.findBtn}>
              <Icon name="search" size={16} color={B.white} />
              <Text style={[T.subheadline, { color: B.white, fontWeight: '600' }]}>Find a dish</Text>
            </Pressable>
          </Card>
        ) : (
          <View style={{ gap: 14 }}>
            {passList.map((p) => (
              <PassCard key={p.id} pass={p} />
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <SectionLabel>My Ratings</SectionLabel>
        {reviewList.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
              Dishes you rate after a verified purchase show up here.
            </Text>
          </Card>
        ) : (
          <Card style={{ overflow: 'hidden' }}>
            {reviewList.map((r, i) => (
              <View key={r.id}>
                {i > 0 && <Separator />}
                <ReviewRow review={r} />
              </View>
            ))}
          </Card>
        )}
      </View>

      <View style={[styles.section, styles.footer]}>
        <ResetButton />
        <Pressable accessibilityRole="button" onPress={() => signOut()} style={styles.footerBtn}>
          <Icon name="logout" size={18} color={B.onSurfaceVariant} />
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, fontWeight: '600' }]}>Sign Out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const STATUS: Record<Pass['status'], { label: string; color: string; bg: string }> = {
  active: { label: 'Ready to scan', color: B.primaryContainer, bg: B.citrusFill },
  verified: { label: 'Purchase verified', color: B.tertiary, bg: B.tertiaryFixed },
  reviewed: { label: 'Reviewed ✓', color: B.secondary, bg: 'rgba(0,110,40,0.1)' },
};

function PassCard({ pass }: { pass: Pass }) {
  const status = STATUS[pass.status];
  const used = pass.status === 'reviewed';

  return (
    <Card style={styles.pass}>
      <View style={styles.passHead}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
            {pass.restaurant_emoji} {pass.restaurant_name}
          </Text>
          <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
            For: <Text style={{ color: B.onSurface, fontWeight: '600' }}>{pass.dish_name}</Text> · {formatWhen(pass.created_at)}
          </Text>
        </View>
        <Text style={[T.caption2, styles.status, { color: status.color, backgroundColor: status.bg }]}>{status.label}</Text>
      </View>

      <View style={styles.qrWrap}>
        <View style={[styles.qrFrame, used && { opacity: 0.25 }]}>
          <QRCode value={`chompproto://pass/${pass.id}`} size={176} />
        </View>
        {used && (
          <View style={styles.qrStamp}>
            <Icon name="check_circle" size={22} color={B.secondary} />
            <Text style={[T.headline, { color: B.secondary }]}>Reviewed</Text>
          </View>
        )}
        <Text style={[T.caption1, styles.code]}>{pass.code}</Text>
        <Text style={[T.caption1, { color: B.onSurfaceVariant, textAlign: 'center' }]} numberOfLines={1}>
          {used
            ? `${pass.rated_count} ${pass.rated_count === 1 ? 'item' : 'items'} rated`
            : pass.status === 'verified'
              ? 'Purchase verified — rate what you ordered'
              : 'Show this at the counter when you order'}
        </Text>
      </View>

      {pass.status === 'active' && (
        <View style={{ gap: 4 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Simulates the restaurant scanning this pass"
            onPress={() => router.push({ pathname: '/pass/[id]', params: { id: pass.id } })}
            style={({ pressed }) => [styles.testBtn, pressed && { opacity: 0.85 }]}>
            <Icon name="qr_code_scanner" size={18} color={B.white} />
            <Text style={[T.headline, { color: B.white }]}>Test</Text>
          </Pressable>
          <Text style={[T.caption2, { color: B.outline, textAlign: 'center', fontWeight: '500' }]}>
            Simulates {pass.restaurant_name} scanning this pass
          </Text>
        </View>
      )}
      {pass.status !== 'active' && pass.order_id && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/review/[orderId]', params: { orderId: pass.order_id! } })}
          style={[styles.testBtn, used ? styles.secondaryBtn : null]}>
          <Icon name={used ? 'receipt_long' : 'star'} size={18} color={used ? B.primaryContainer : B.white} />
          <Text style={[T.headline, { color: used ? B.primaryContainer : B.white }]}>{used ? 'View my ratings' : 'Rate your order'}</Text>
        </Pressable>
      )}
    </Card>
  );
}

function ReviewRow({ review: r }: { review: MyReview }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: r.restaurant_id } })}
      style={styles.reviewRow}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
          {r.dish_name}
        </Text>
        <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
          {r.restaurant_name} · {formatWhen(r.created_at)}
        </Text>
        {r.comment ? (
          <Text style={[T.footnote, { color: B.onSurface, fontStyle: 'italic' }]} numberOfLines={2}>
            “{r.comment}”
          </Text>
        ) : null}
      </View>
      <StarRow value={r.rating} size={14} />
    </Pressable>
  );
}

/** Two-tap confirm so it works the same on iOS and web. */
function ResetButton() {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(t);
  }, [armed]);

  const press = async () => {
    if (!armed) return setArmed(true);
    setArmed(false);
    await resetDemoData();
    showToast('Demo data cleared — passes and ratings removed', '🧹');
  };

  return (
    <Pressable accessibilityRole="button" onPress={press} style={[styles.footerBtn, armed && styles.footerBtnArmed]}>
      <Icon name="restart_alt" size={18} color={armed ? B.white : B.error} />
      <Text style={[T.subheadline, { color: armed ? B.white : B.error, fontWeight: '600' }]}>
        {armed ? 'Tap again to clear passes & ratings' : 'Reset demo data'}
      </Text>
    </Pressable>
  );
}

function Stat({ value, label, accent }: { value: string; label: string; accent?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[T.headline, { color: accent ? B.primaryContainer : B.onSurface }]}>{value}</Text>
      <Text style={[T.caption2, { color: B.onSurfaceVariant, marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  headerBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  guest: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 24 },
  guestBtn: {
    marginTop: 8,
    height: 48,
    paddingHorizontal: 40,
    borderRadius: 12,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundImage: 'linear-gradient(180deg, rgba(255,96,0,0.12) 0%, #F4F3F8 50%, #FAF9FE 100%)',
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    padding: 4,
    backgroundColor: B.surface,
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
    marginBottom: 8,
  },
  avatar: { flex: 1, borderRadius: 44 },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  stats: { width: '100%', marginTop: 16, flexDirection: 'row', paddingVertical: 12 },
  stat: { flex: 1, alignItems: 'center' },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  emptyCard: { padding: 16, alignItems: 'center', gap: 6 },
  findBtn: {
    marginTop: 6,
    height: 40,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: B.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pass: { padding: 14, gap: 12, borderRadius: 18, boxShadow: '0 4px 12px rgba(0,0,0,0.06)' },
  passHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  status: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', fontWeight: '700' },
  qrWrap: { alignItems: 'center', gap: 6 },
  qrFrame: { padding: 10, borderRadius: 16, backgroundColor: B.white, borderWidth: 1, borderColor: B.highest },
  qrStamp: {
    position: 'absolute',
    top: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: B.lowest,
    boxShadow: shadowSm,
  },
  code: { color: B.onSurface, fontWeight: '700', letterSpacing: 2 },
  testBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: B.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0 4px 10px rgba(255,96,0,0.25)',
  },
  secondaryBtn: { backgroundColor: B.citrusFill, boxShadow: 'none' },
  reviewRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  footer: { gap: 10, paddingTop: 28 },
  footerBtn: {
    height: 46,
    borderRadius: 12,
    backgroundColor: B.lowest,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: shadowSm,
  },
  footerBtnArmed: { backgroundColor: B.error },
});
