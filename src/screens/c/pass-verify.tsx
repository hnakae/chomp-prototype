// "What did they buy?" — Design C. The restaurant scans the diner's QR pass and ticks every
// menu item that was bought, so the diner can rate all of them.
//   mode "business": the business phone (Scan tab / waiting list). Only the owner's own
//                    restaurant's passes can be verified; ends on a confirmation.
//   mode "test":     the diner's "Test scan (no business phone)" shortcut; goes straight on
//                    to the diner's review screen.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useOwnerAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { QRCode } from '@/components/qr-code';
import { showToast } from '@/components/toast';
import { useDbQuery } from '@/db/client';
import { markVerifiedHere } from '@/db/live';
import { getPass, restaurantDetail, verifyPurchase, type Pass } from '@/db/queries';
import { formatPrice, formatWhen } from '@/lib/format';
import { B, T, shadowSm } from '@/screens/b/theme';
import { Card, SectionLabel, Separator } from '@/screens/b/ui';

import { OwnerOnly } from './business/parts';
import { DishThumb } from './parts';

type Mode = 'test' | 'business';

export function PassVerify({ mode }: { mode: Mode }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user: owner } = useOwnerAuth();
  const { data } = useDbQuery(`pass-verify:${id}`, async () => {
    const pass = await getPass(id);
    if (!pass) return null;
    const detail = await restaurantDetail(pass.restaurant_id, null);
    return { pass, menu: detail?.menu ?? [] };
  });

  // Ticked dish ids. `null` until the user changes it: then the planned dish counts as ticked.
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ count: number } | null>(null);

  const business = mode === 'business';
  const close = () =>
    router.canGoBack() ? router.back() : router.replace(business ? '/business/dashboard' : '/profile');

  if (!data) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{data === null ? 'Pass not found.' : 'Scanning…'}</Text>
      </View>
    );
  }

  const { pass, menu } = data;
  const selected = picked ?? new Set([pass.dish_id]);
  const total = menu.filter((d) => selected.has(d.id)).reduce((sum, d) => sum + d.price_cents, 0);
  const wrongPlace = business && !!owner && pass.restaurant_id !== owner.restaurant_id;
  const alreadyUsed = pass.status !== 'active';
  const canVerify = !wrongPlace && !alreadyUsed && !done;

  const toggle = (dishId: string) => {
    const next = new Set(selected);
    if (next.has(dishId)) next.delete(dishId);
    else next.add(dishId);
    setPicked(next);
  };

  const verify = async () => {
    if (selected.size === 0 || busy) return;
    setBusy(true);
    markVerifiedHere(pass.id);
    try {
      const orderId = await verifyPurchase(pass.id, [...selected], business ? (owner?.restaurant_id ?? undefined) : undefined);
      if (business) {
        setDone({ count: selected.size });
        setBusy(false);
      } else {
        showToast(`${pass.restaurant_name} verified ${selected.size} ${selected.size === 1 ? 'item' : 'items'}`, '✅');
        router.replace({ pathname: '/review/[orderId]', params: { orderId } });
      }
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not verify — try again');
      setBusy(false);
    }
  };

  if (done) return <Verified pass={pass} count={done.count} insetsBottom={insets.bottom} onDone={close} />;

  return (
    <View style={styles.screen}>
      <View style={styles.grabber} />
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[T.caption2, styles.kicker]}>{business ? 'PASS SCANNED AT THE REGISTER' : 'TEST SCAN · NO BUSINESS PHONE'}</Text>
          <Text style={[T.title3, { color: B.onSurface }]}>{pass.restaurant_name}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={close} style={styles.closeBtn}>
          <Icon name="close" size={18} color={B.onSurfaceVariant} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140 + insets.bottom, gap: 16 }}>
        <Card style={styles.scanned}>
          <View style={styles.scannedQr}>
            <QRCode value={`chompproto://pass/${pass.id}`} size={64} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={styles.okRow}>
              <Icon name={wrongPlace ? 'cancel' : 'check_circle'} size={16} color={wrongPlace ? B.error : B.secondary} />
              <Text style={[T.subheadline, { color: wrongPlace ? B.error : B.secondary, fontWeight: '700' }]}>
                {wrongPlace ? 'Different restaurant' : 'Pass scanned'}
              </Text>
            </View>
            <Text style={[T.headline, { color: B.onSurface }]}>{pass.user_name}</Text>
            <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>
              {pass.code} · came for {pass.dish_name}
            </Text>
          </View>
        </Card>

        {wrongPlace ? (
          <Card style={styles.notice}>
            <Text style={{ fontSize: 28 }}>🚫</Text>
            <Text style={[T.headline, { color: B.onSurface, textAlign: 'center' }]}>This pass is for {pass.restaurant_name}</Text>
            <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
              Only passes for your restaurant can be verified here.
            </Text>
          </Card>
        ) : alreadyUsed ? (
          <AlreadyVerified pass={pass} business={business} />
        ) : (
          <View>
            <SectionLabel right={<Text style={[T.footnote, { color: B.onSurfaceVariant }]}>{selected.size} selected</Text>}>
              What did they buy?
            </SectionLabel>
            <Card style={{ overflow: 'hidden', borderRadius: 16 }}>
              {menu.map((dish, i) => {
                const on = selected.has(dish.id);
                return (
                  <View key={dish.id}>
                    {i > 0 && <Separator inset={72} />}
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={`${dish.name}, ${formatPrice(dish.price_cents)}`}
                      onPress={() => toggle(dish.id)}
                      style={({ pressed }) => [styles.item, pressed && { backgroundColor: B.low }]}>
                      <DishThumb image={dish.image} emoji={pass.restaurant_emoji} size={48} />
                      <View style={{ flex: 1 }}>
                        <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]} numberOfLines={1}>
                          {dish.name}
                        </Text>
                        <Text style={[T.caption1, { color: B.onSurfaceVariant }]}>
                          {formatPrice(dish.price_cents)}
                          {dish.id === pass.dish_id ? ' · planned dish' : ''}
                        </Text>
                      </View>
                      <Icon name={on ? 'check_box' : 'check_box_outline_blank'} size={24} color={on ? B.primaryContainer : B.outlineVariant} />
                    </Pressable>
                  </View>
                );
              })}
            </Card>
            <Text style={[T.caption1, styles.note]}>
              {business
                ? `${pass.user_name.split(' ')[0]} gets a prompt to rate every item you tick.`
                : 'Shortcut for rehearsing without the business phone. On the real flow, staff verify this in the business app.'}
            </Text>
          </View>
        )}
      </ScrollView>

      {canVerify && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.totalRow}>
            <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>Order total</Text>
            <Text style={[T.headline, { color: B.onSurface }]}>{formatPrice(total)}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={selected.size === 0 || busy}
            onPress={verify}
            style={({ pressed }) => [styles.verify, (selected.size === 0 || busy) && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}>
            <Icon name="verified" size={18} color={B.white} />
            <Text style={[T.headline, { color: B.white }]}>
              {busy ? 'Verifying…' : `Verify purchase (${selected.size} ${selected.size === 1 ? 'item' : 'items'})`}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function AlreadyVerified({ pass, business }: { pass: Pass; business: boolean }) {
  const items = `${pass.item_count} ${pass.item_count === 1 ? 'item' : 'items'}`;
  return (
    <Card style={styles.notice}>
      <Icon name="verified" size={28} color={B.secondary} />
      <Text style={[T.headline, { color: B.onSurface, textAlign: 'center' }]}>Already verified</Text>
      <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
        {pass.verified_at ? `${formatWhen(pass.verified_at)} · ` : ''}
        {items} · {pass.status === 'reviewed' ? `${pass.rated_count} rated ✓` : 'waiting for their ratings'}
      </Text>
      {!business && pass.order_id && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace({ pathname: '/review/[orderId]', params: { orderId: pass.order_id! } })}>
          <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>Open the review</Text>
        </Pressable>
      )}
    </Card>
  );
}

function Verified({ pass, count, insetsBottom, onDone }: { pass: Pass; count: number; insetsBottom: number; onDone: () => void }) {
  const first = pass.user_name.split(' ')[0];
  return (
    <View style={[styles.screen, styles.center, { paddingHorizontal: 24, paddingBottom: insetsBottom }]}>
      <View style={styles.bigCheck}>
        <Icon name="check" size={44} color={B.white} />
      </View>
      <Text style={[T.title2, { color: B.onSurface, textAlign: 'center', marginTop: 16 }]}>Purchase verified</Text>
      <Text style={[T.body, { color: B.onSurfaceVariant, textAlign: 'center', marginTop: 6, maxWidth: 320 }]}>
        {first} can now rate {count} {count === 1 ? 'item' : 'items'} on their phone. Their ratings will show up on your dashboard.
      </Text>
      <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 28 }}>
        <Pressable accessibilityRole="button" onPress={onDone} style={({ pressed }) => [styles.verify, pressed && { opacity: 0.85 }]}>
          <Text style={[T.headline, { color: B.white }]}>Done</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/business/scan')}
          style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.85 }]}>
          <Icon name="qr_code_scanner" size={18} color={B.primaryContainer} />
          <Text style={[T.headline, { color: B.primaryContainer }]}>Scan another pass</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Route: the diner's "Test scan" shortcut (/pass/[id]). */
export default function PassVerifyTestC() {
  return <PassVerify mode="test" />;
}

/** Route: the business phone (/business/verify/[id]). Owners only. */
export function PassVerifyBusinessC() {
  return <OwnerOnly>{() => <PassVerify mode="business" />}</OwnerOnly>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  center: { alignItems: 'center', justifyContent: 'center' },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: B.highest, marginTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  kicker: { color: B.primary, letterSpacing: 1, fontWeight: '700' },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanned: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16 },
  scannedQr: { padding: 4, borderRadius: 8, backgroundColor: B.white, borderWidth: 1, borderColor: B.highest },
  okRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  notice: { padding: 18, gap: 8, alignItems: 'center', borderRadius: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 10 },
  note: { color: B.outline, textAlign: 'center', paddingTop: 10, paddingHorizontal: 12, fontWeight: '500' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
    backgroundColor: 'rgba(242,242,247,0.97)',
    boxShadow: '0 -1px 12px rgba(0,0,0,0.06)',
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  verify: {
    height: 50,
    borderRadius: 12,
    backgroundColor: B.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: shadowSm,
  },
  secondary: {
    height: 50,
    borderRadius: 12,
    backgroundColor: B.citrusFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bigCheck: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: B.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 24px rgba(0,110,40,0.3)',
  },
});
