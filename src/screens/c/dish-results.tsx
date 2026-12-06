// Dish results — Design C: one dish at every restaurant that serves it, ranked by dish rating,
// with each place's hours and address so diners know where to go.
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { useDbQuery } from '@/db/client';
import { dishAcrossRestaurants, type DishAtRestaurant } from '@/db/queries';
import { formatPrice } from '@/lib/format';
import { todaysHours } from '@/lib/hours';
import { B, T, shadowSm } from '@/screens/b/theme';
import { NavBar } from '@/screens/b/ui';

import { AddToPlaylistButton } from './library-parts';
import { MyRatingChip, OpenStatusText, openDirections, PassButton, RatingBadge, useGetPass } from './parts';

export default function DishResultsC() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { data, loading } = useDbQuery(`dish-results:${name}:${user?.id ?? ''}`, () => dishAcrossRestaurants(name, user?.id ?? null));
  const { getPass, busyId } = useGetPass();
  const rows = data ?? [];

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar title={name} background={B.grouped} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.intro}>
          <Text style={[T.title2, { color: B.onSurface }]}>{name}</Text>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>
            {loading && !data ? 'Finding spots…' : `${rows.length} ${rows.length === 1 ? 'spot' : 'spots'} in Salem · ranked by dish rating`}
          </Text>
        </View>

        {rows.map((row, i) => (
          <ResultCard
            key={row.id}
            row={row}
            rank={i + 1}
            busy={busyId === row.id}
            onGetPass={() => getPass(row)}
          />
        ))}

        {!loading && rows.length === 0 && (
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, textAlign: 'center', paddingTop: 32 }]}>
            No restaurants serve this dish yet.
          </Text>
        )}

        {!user && rows.length > 0 && (
          <Text style={[T.footnote, styles.hint]}>Sign in to save a QR pass for the spot you pick.</Text>
        )}
      </ScrollView>
    </View>
  );
}

function ResultCard({ row, rank, busy, onGetPass }: { row: DishAtRestaurant; rank: number; busy: boolean; onGetPass: () => void }) {
  const top = rank === 1;
  const openPlace = () => router.push({ pathname: '/restaurant/[id]', params: { id: row.restaurant_id } });

  return (
    <View style={[styles.card, top && styles.cardTop]}>
      {top && (
        <View style={styles.topBanner}>
          <Icon name="military_tech" size={16} color={B.white} />
          <Text style={[T.caption1, { color: B.white, fontWeight: '700', letterSpacing: 0.4 }]}>TOP RATED {row.name.toUpperCase()}</Text>
        </View>
      )}

      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${row.restaurant_name}`} onPress={openPlace} style={styles.head}>
        <View style={styles.thumb}>
          <Image source={row.restaurant_image} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} accessible={false} />
          <Text style={styles.rank}>#{rank}</Text>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
            {row.restaurant_name}
          </Text>
          <View style={styles.ratingRow}>
            <RatingBadge avg={row.avg_rating} count={row.rating_count} />
            <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>{formatPrice(row.price_cents)}</Text>
          </View>
          <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
            {row.description}
          </Text>
        </View>
        <Icon name="chevron_right" size={18} color={B.outlineVariant} />
      </Pressable>

      <View style={styles.info}>
        <View style={styles.infoRow}>
          <Icon name="schedule" size={15} color={B.onSurfaceVariant} />
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <OpenStatusText hours={row.hours} compact />
            <Text style={[T.caption1, { color: B.onSurfaceVariant }]}>Today {todaysHours(row.hours)}</Text>
          </View>
        </View>
        <Pressable accessibilityRole="link" accessibilityLabel={`Directions to ${row.restaurant_name}`} onPress={() => openDirections(row.address)} style={styles.infoRow}>
          <Icon name="location_on" size={15} color={B.primaryContainer} />
          <Text style={[T.caption1, { color: B.onSurface, flex: 1 }]} numberOfLines={1}>
            {row.address.replace(', Salem, OR', '')} · {row.area} · {row.distance}
          </Text>
          <Text style={[T.caption1, { color: B.primaryContainer, fontWeight: '700' }]}>Directions</Text>
        </Pressable>
      </View>

      <View style={styles.actions}>
        {row.my_rating ? <MyRatingChip rating={row.my_rating} /> : <View />}
        <View style={styles.actionsRight}>
          <AddToPlaylistButton
            dish={{
              dish_id: row.id,
              name: row.name,
              restaurant_id: row.restaurant_id,
              restaurant_name: row.restaurant_name,
              emoji: row.emoji,
              image: row.image || row.restaurant_image || null,
            }}
          />
          <PassButton hasPass={!!row.has_pass} busy={busy} primary={top} onPress={onGetPass} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  content: { paddingHorizontal: 16, gap: 14 },
  intro: { paddingTop: 4, paddingBottom: 2, paddingHorizontal: 4, gap: 2 },
  card: { backgroundColor: B.lowest, borderRadius: 18, overflow: 'hidden', boxShadow: shadowSm },
  cardTop: { borderWidth: 2, borderColor: B.primaryContainer, boxShadow: '0 6px 16px rgba(255,96,0,0.18)' },
  topBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: B.primaryContainer,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  thumb: { width: 76, height: 76, borderRadius: 12, overflow: 'hidden', backgroundColor: B.container },
  rank: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    color: B.white,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  info: { marginHorizontal: 12, padding: 10, borderRadius: 12, backgroundColor: B.low, gap: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
  },
  actionsRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hint: { color: B.onSurfaceVariant, textAlign: 'center', paddingTop: 4 },
});
