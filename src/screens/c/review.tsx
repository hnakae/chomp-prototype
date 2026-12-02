// Review — Design C: rate every item from a verified purchase. Ratings are saved to the
// on-device database and immediately change each dish's average and ranking.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { StarInput, StarRow } from '@/components/stars';
import { showToast } from '@/components/toast';
import { useDbQuery } from '@/db/client';
import { dishStanding, getOrder, submitReviews, type Order } from '@/db/queries';
import { formatPrice, formatWhen } from '@/lib/format';
import { B, T } from '@/screens/b/theme';
import { Card, NavBar } from '@/screens/b/ui';

import { DishThumb } from './parts';

type Draft = Partial<Record<string, { rating: number; comment: string }>>;
type Standing = NonNullable<Awaited<ReturnType<typeof dishStanding>>> & { dishId: string; given: number };

export default function ReviewC() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { data: order, loading } = useDbQuery(`order:${orderId}`, () => getOrder(orderId));
  const [draft, setDraft] = useState<Draft>({});
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Standing[] | null>(null);

  if (!order) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <NavBar title="Rate your order" />
        <Text style={[T.subheadline, styles.centerText]}>{loading ? 'Loading…' : 'Order not found.'}</Text>
      </View>
    );
  }

  const alreadyReviewed = order.items.some((i) => i.rating !== null);
  if (results) return <ThankYou order={order} results={results} />;
  // While submitting, the order reloads with ratings before the thank-you is ready; keep the form up.
  if (alreadyReviewed && !busy) return <SavedRatings order={order} />;

  const ratedCount = order.items.filter((i) => (draft[i.dish_id]?.rating ?? 0) > 0).length;
  const set = (dishId: string, patch: Partial<{ rating: number; comment: string }>) =>
    setDraft((d) => ({ ...d, [dishId]: { ...(d[dishId] ?? { rating: 0, comment: '' }), ...patch } }));

  const submit = async () => {
    if (!user || ratedCount === 0 || busy) return;
    setBusy(true);
    try {
      const entries = order.items
        .filter((i) => (draft[i.dish_id]?.rating ?? 0) > 0)
        .map((i) => ({ dishId: i.dish_id, rating: draft[i.dish_id]!.rating, comment: draft[i.dish_id]!.comment }));
      await submitReviews(order.id, user.id, entries);
      const standings = await Promise.all(
        entries.map(async (e) => ({ ...(await dishStanding(e.dishId))!, dishId: e.dishId, given: e.rating })),
      );
      setResults(standings);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not save — try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar title="Rate your order" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 120 + insets.bottom }]} keyboardShouldPersistTaps="handled">
          <View style={styles.verifiedBanner}>
            <Icon name="verified" size={18} color={B.secondary} />
            <View style={{ flex: 1 }}>
              <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '700' }]}>
                Verified purchase at {order.restaurant_name}
              </Text>
              <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>
                {formatWhen(order.verified_at)} · {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
              </Text>
            </View>
          </View>

          <Text style={[T.title3, { color: B.onSurface, paddingHorizontal: 4 }]}>How was everything?</Text>

          {!user && (
            <Card style={{ padding: 14 }}>
              <Text style={[T.subheadline, { color: B.onSurface }]}>Sign in as the diner on this pass to leave ratings.</Text>
            </Card>
          )}

          {order.items.map((item) => (
            <Card key={item.dish_id} style={styles.itemCard}>
              <View style={styles.itemHead}>
                <DishThumb image={item.image} emoji={order.restaurant_emoji} size={56} />
                <View style={{ flex: 1 }}>
                  <Text style={[T.headline, { color: B.onSurface }]}>{item.name}</Text>
                  <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
                    {formatPrice(item.price_cents)} · {item.description}
                  </Text>
                </View>
              </View>
              <StarInput label={item.name} value={draft[item.dish_id]?.rating ?? 0} onChange={(rating) => set(item.dish_id, { rating })} />
              <TextInput
                value={draft[item.dish_id]?.comment ?? ''}
                onChangeText={(comment) => set(item.dish_id, { comment })}
                placeholder="Add a quick note (optional)"
                placeholderTextColor={B.outline}
                style={[T.subheadline, styles.comment]}
                maxLength={280}
                multiline
                accessibilityLabel={`Comment on ${item.name}`}
              />
            </Card>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          disabled={!user || ratedCount === 0 || busy}
          onPress={submit}
          style={({ pressed }) => [styles.submit, (!user || ratedCount === 0 || busy) && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}>
          <Text style={[T.headline, { color: B.white }]}>
            {busy ? 'Saving…' : ratedCount === 0 ? 'Rate at least one item' : `Submit ${ratedCount} ${ratedCount === 1 ? 'rating' : 'ratings'}`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function ThankYou({ order, results }: { order: Order; results: Standing[] }) {
  const insets = useSafeAreaInsets();
  const first = results[0];
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: 40, paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.thanksHead}>
          <Text style={{ fontSize: 56 }}>🥑</Text>
          <Text style={[T.title1, { color: B.onSurface, textAlign: 'center' }]}>Thanks for chomping!</Text>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, textAlign: 'center', maxWidth: 300 }]}>
            Your ratings for {order.restaurant_name} are saved and already count toward each dish’s ranking.
          </Text>
        </View>

        <Card style={{ overflow: 'hidden' }}>
          {results.map((r, i) => (
            <View key={r.dishId} style={[styles.resultRow, i > 0 && styles.resultBorder]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[T.headline, { color: B.onSurface }]}>{r.name}</Text>
                <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>
                  Now ★ {r.avg_rating.toFixed(2)} from {r.rating_count} ratings · #{r.rank} of {r.spots} in Salem
                </Text>
              </View>
              <StarRow value={r.given} size={14} />
            </View>
          ))}
        </Card>

        <View style={{ gap: 10 }}>
          {first && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace({ pathname: '/dish/[name]', params: { name: first.name } })}
              style={styles.submit}>
              <Icon name="trending_up" size={18} color={B.white} />
              <Text style={[T.headline, { color: B.white }]}>See {first.name} rankings</Text>
            </Pressable>
          )}
          <Pressable accessibilityRole="button" onPress={() => router.navigate('/profile')} style={styles.secondary}>
            <Text style={[T.headline, { color: B.primaryContainer }]}>Back to profile</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function SavedRatings({ order }: { order: Order }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar title="My ratings" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.verifiedBanner}>
          <Icon name="check_circle" size={18} color={B.secondary} />
          <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600', flex: 1 }]}>
            Reviewed · {order.restaurant_name} · {formatWhen(order.verified_at)}
          </Text>
        </View>
        {order.items.map((item) => (
          <Card key={item.dish_id} style={styles.itemCard}>
            <View style={styles.itemHead}>
              <DishThumb image={item.image} emoji={order.restaurant_emoji} size={48} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[T.headline, { color: B.onSurface }]}>{item.name}</Text>
                {item.rating ? <StarRow value={item.rating} size={15} /> : <Text style={[T.footnote, { color: B.outline }]}>Not rated</Text>}
              </View>
            </View>
            {item.comment ? <Text style={[T.subheadline, { color: B.onSurface, fontStyle: 'italic' }]}>“{item.comment}”</Text> : null}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  centerText: { color: B.onSurfaceVariant, textAlign: 'center', paddingTop: 48 },
  content: { paddingHorizontal: 16, gap: 14 },
  verifiedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(0,110,40,0.08)',
  },
  itemCard: { padding: 14, gap: 10, borderRadius: 16 },
  itemHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  comment: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: B.low,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: B.onSurface,
    textAlignVertical: 'top',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: 'rgba(242,242,247,0.97)',
    boxShadow: '0 -1px 12px rgba(0,0,0,0.06)',
  },
  submit: {
    height: 50,
    borderRadius: 12,
    backgroundColor: B.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0 4px 10px rgba(255,96,0,0.25)',
  },
  secondary: {
    height: 50,
    borderRadius: 12,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thanksHead: { alignItems: 'center', gap: 8, paddingBottom: 8 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  resultBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: B.highest },
});
