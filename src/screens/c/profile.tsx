// User Profile — Design C: Design B profile with the diner's saved QR passes and ratings.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { changeProfilePhoto, deleteAccount, signOut, useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { QRCode } from '@/components/qr-code';
import { showToast } from '@/components/toast';
import { StarRow } from '@/components/stars';
import { useDbQuery } from '@/db/client';
import { listMyReviews, listPasses, type MyReview, type Pass, type User } from '@/db/queries';
import { avatarUrl } from '@/lib/avatar';
import { formatWhen } from '@/lib/format';
import { B, T } from '@/screens/b/theme';
import { Card, SectionLabel, Separator, TabHeader } from '@/screens/b/ui';

import { initials } from './business/parts';
import { AvocadoLogo, ConfirmFooterButton, FooterButton, goDinerHome, ResetDemoButton } from './parts';

/** Signing out returns to the welcome screen, which offers both diner and business sign-in. */
async function signOutToWelcome() {
  await signOut();
  router.dismissTo('/');
}

export default function ProfileC() {
  const insets = useSafeAreaInsets();
  const { user, ready } = useAuth();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader
        title="Diner Profile"
        logo={<AvocadoLogo />}
        onLogoPress={goDinerHome}
        right={
          user ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Sign out" hitSlop={8} onPress={signOutToWelcome} style={styles.headerBtn}>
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
  const passes = useDbQuery(`passes:${user.id}`, () => listPasses());
  const reviews = useDbQuery(`reviews:${user.id}`, () => listMyReviews());
  const passList = passes.data ?? [];
  const reviewList = reviews.data ?? [];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.hero}>
        <ProfilePhoto user={user} />
        <Text style={[T.title2, { color: B.onSurface }]}>{user.name}</Text>
        <View style={styles.handleRow}>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{user.handle} •</Text>
          <Icon name="location_on" size={15} color={B.primaryContainer} />
          <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{user.city}</Text>
        </View>
        <Card style={styles.stats}>
          <Stat value={String(passList.length)} label="QR Passes" accent />
          <Stat value={String(reviewList.length)} label="Ratings" />
          {/* Following isn't built yet, so nobody has followers. */}
          <Stat value="0" label="Followers" />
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
        <ConfirmFooterButton
          icon="storefront"
          label="Switch to business app"
          armedLabel="Tap again: signs you out, then opens business sign-in"
          color={B.primaryContainer}
          onConfirm={async () => {
            // One account per phone: the business signs in with its own login.
            await signOut();
            router.push('/business/sign-in');
          }}
        />
        <ResetDemoButton />
        <FooterButton icon="logout" label="Sign Out" onPress={signOutToWelcome} />
        <ConfirmFooterButton
          icon="delete"
          label="Delete account"
          armedLabel="Tap again: deletes your account, passes and ratings"
          onConfirm={async () => {
            try {
              await deleteAccount();
              showToast('Your account was deleted', '👋');
              router.dismissTo('/');
            } catch (e) {
              showToast(e instanceof Error ? e.message : 'Could not delete the account — try again');
            }
          }}
        />
      </View>
    </ScrollView>
  );
}

/** The profile picture. Tap it to choose a new one from the photo library. */
function ProfilePhoto({ user }: { user: User }) {
  const [busy, setBusy] = useState(false);
  const uri = avatarUrl(user.avatar);

  const change = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (await changeProfilePhoto()) showToast('Profile photo updated', '📸');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not update the photo — try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={uri ? 'Change profile photo' : 'Add a profile photo'}
      onPress={change}
      style={({ pressed }) => [styles.avatarRing, pressed && { opacity: 0.85 }]}>
      {uri ? (
        <Image source={uri} style={styles.avatar} contentFit="cover" transition={150} accessible={false} />
      ) : (
        <View style={[styles.avatar, styles.avatarEmpty]}>
          <Text style={[T.title2, { color: B.white }]}>{initials(user.name) || '🥑'}</Text>
        </View>
      )}
      {busy ? (
        <View style={styles.avatarBusy}>
          <ActivityIndicator color={B.white} />
        </View>
      ) : null}
      <View style={styles.avatarBadge}>
        <Icon name="photo_camera" size={15} color={B.white} />
      </View>
    </Pressable>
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

      {used ? (
        // Reviewed: the pass is used up, so the QR collapses to a one-line summary.
        <View style={styles.usedRow}>
          <Icon name="check_circle" size={20} color={B.secondary} />
          <Text style={[T.subheadline, { color: B.onSurface, flex: 1 }]} numberOfLines={1}>
            {pass.rated_count} {pass.rated_count === 1 ? 'item' : 'items'} rated
          </Text>
          <Text style={[T.caption1, styles.usedCode]}>{pass.code}</Text>
        </View>
      ) : (
        <View style={styles.qrWrap}>
          <View style={styles.qrFrame}>
            <QRCode value={`chompproto://pass/${pass.id}`} size={176} />
          </View>
          <Text style={[T.caption1, styles.code]}>{pass.code}</Text>
          <Text style={[T.caption1, { color: B.onSurfaceVariant, textAlign: 'center' }]} numberOfLines={1}>
            {pass.status === 'verified'
              ? `Purchase verified — rate your ${pass.item_count} ${pass.item_count === 1 ? 'item' : 'items'}`
              : 'Show this at the counter when you order'}
          </Text>
        </View>
      )}

      {pass.status === 'active' && (
        <View style={{ gap: 4 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Simulates the restaurant scanning this pass"
            onPress={() => router.push({ pathname: '/pass/[id]', params: { id: pass.id } })}
            style={({ pressed }) => [styles.testBtn, pressed && { opacity: 0.85 }]}>
            <Icon name="qr_code_scanner" size={18} color={B.white} />
            <Text style={[T.headline, { color: B.white }]}>Test scan (no business phone)</Text>
          </Pressable>
          <Text style={[T.caption2, { color: B.outline, textAlign: 'center', fontWeight: '500' }]}>
            Simulates {pass.restaurant_name} scanning this pass. On the real flow, the business app scans it.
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
  avatarEmpty: { backgroundColor: B.primary, alignItems: 'center', justifyContent: 'center' },
  avatarBusy: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 4,
    bottom: 4,
    borderRadius: 44,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: B.surface,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  code: { color: B.onSurface, fontWeight: '700', letterSpacing: 2 },
  usedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: B.low,
  },
  usedCode: { color: B.onSurfaceVariant, fontWeight: '700', letterSpacing: 1 },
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
});
