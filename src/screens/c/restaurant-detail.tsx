// Restaurant Detail — Design C: Design B layout with live data — where it is, when it's open,
// and its menu ranked by dish rating (each dish can be saved as a QR pass).
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { useDbQuery } from '@/db/client';
import { restaurantDetail, type Dish } from '@/db/queries';
import { formatPrice } from '@/lib/format';
import { weekRows } from '@/lib/hours';
import { B, T } from '@/screens/b/theme';
import { Card, goBack, SectionLabel, Separator } from '@/screens/b/ui';

import { DishThumb, MyRatingChip, OpenStatusText, openDirections, PassButton, RatingBadge, useGetPass } from './parts';

export default function RestaurantDetailC() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { data, loading } = useDbQuery(`restaurant:${id}:${user?.id ?? ''}`, () => restaurantDetail(id, user?.id ?? null));
  const { getPass, busyId } = useGetPass();

  if (!data) {
    return (
      <View style={[styles.screen, styles.center, { paddingTop: insets.top }]}>
        <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{loading ? 'Loading…' : 'Restaurant not found.'}</Text>
        {!loading && (
          <Pressable accessibilityRole="button" onPress={() => goBack('/home')} style={{ padding: 12 }}>
            <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>Go back</Text>
          </Pressable>
        )}
      </View>
    );
  }

  const { restaurant: r, menu, hours } = data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <View style={[styles.hero, { height: 240 + insets.top }]}>
        <Image source={r.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessible={false} />
        <View style={styles.heroScrim} />
        <View style={[styles.heroTop, { top: insets.top + 12 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => goBack('/home')} style={styles.circleBtn}>
            <Icon name="arrow_back_ios_new" size={20} color={B.white} />
          </Pressable>
        </View>
        <View style={styles.heroBottom}>
          <View style={styles.cuisinePill}>
            <Text style={{ fontSize: 14 }}>{r.emoji}</Text>
            <Text style={[T.caption1, { color: B.white, fontWeight: '700', letterSpacing: 0.4 }]}>
              {r.cuisine.toUpperCase()} · {r.price}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.identity}>
        <Text style={[T.title1, { color: B.onSurface }]}>{r.name}</Text>
        <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{r.blurb}</Text>
        <View style={{ paddingTop: 4 }}>
          <OpenStatusText hours={hours} />
        </View>
      </View>

      <View style={styles.section}>
        <SectionLabel>Location</SectionLabel>
        <Card style={styles.locationCard}>
          <View style={styles.locationRow}>
            <View style={styles.locationIcon}>
              <Icon name="location_on" size={20} color={B.primaryContainer} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>{r.address.split(', Salem')[0]}</Text>
              <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>
                {r.area}, Salem, OR · {r.distance} away
              </Text>
            </View>
          </View>
          <View style={styles.locationActions}>
            <Pressable accessibilityRole="button" onPress={() => openDirections(r.address)} style={[styles.locBtn, styles.locBtnPrimary]}>
              <Icon name="directions" size={18} color={B.white} />
              <Text style={[T.subheadline, { color: B.white, fontWeight: '600' }]}>Directions</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Call ${r.name}`}
              onPress={() => Linking.openURL(`tel:${r.phone.replace(/[^0-9]/g, '')}`).catch(() => {})}
              style={[styles.locBtn, styles.locBtnSecondary]}>
              <Icon name="call" size={17} color={B.primaryContainer} />
              <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>{r.phone}</Text>
            </Pressable>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel>Hours</SectionLabel>
        <Card style={{ paddingVertical: 6 }}>
          {weekRows(hours).map((row) => (
            <View key={row.day} style={[styles.hoursRow, row.isToday && styles.hoursToday]}>
              <Text style={[T.subheadline, { color: B.onSurface, fontWeight: row.isToday ? '700' : '400' }]}>
                {row.name}
                {row.isToday ? '  · Today' : ''}
              </Text>
              <Text
                style={[
                  T.subheadline,
                  { color: row.hours === 'Closed' ? B.error : row.isToday ? B.onSurface : B.onSurfaceVariant, fontWeight: row.isToday ? '700' : '400' },
                ]}>
                {row.hours}
              </Text>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel right={<Text style={[T.footnote, { color: B.primaryContainer, fontWeight: '600' }]}>Ranked by dish rating</Text>}>
          Menu
        </SectionLabel>
        <Card style={{ overflow: 'hidden', borderRadius: 16 }}>
          {menu.map((dish, i) => (
            <View key={dish.id}>
              {i > 0 && <Separator inset={100} />}
              <MenuRow dish={dish} rank={i + 1} emoji={r.emoji} busy={busyId === dish.id} onGetPass={() => getPass(dish)} />
            </View>
          ))}
        </Card>
        {!user && <Text style={[T.footnote, styles.hint]}>Sign in to save a QR pass and rate what you order.</Text>}
      </View>
    </ScrollView>
  );
}

function MenuRow({ dish, rank, emoji, busy, onGetPass }: { dish: Dish; rank: number; emoji: string; busy: boolean; onGetPass: () => void }) {
  return (
    <View style={styles.dish}>
      <DishThumb image={dish.image} emoji={emoji} size={76} rank={rank} />
      <View style={styles.dishBody}>
        <View style={styles.dishTop}>
          <Text style={[T.headline, { color: B.onSurface, flex: 1 }]} numberOfLines={1}>
            {dish.name}
          </Text>
          <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>{formatPrice(dish.price_cents)}</Text>
        </View>
        <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
          {dish.description}
        </Text>
        <View style={styles.dishMeta}>
          <RatingBadge avg={dish.avg_rating} count={dish.rating_count} />
          {dish.my_rating ? <MyRatingChip rating={dish.my_rating} /> : null}
        </View>
        <PassButton hasPass={!!dish.has_pass} busy={busy} onPress={onGetPass} style={styles.dishPass} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  center: { alignItems: 'center', justifyContent: 'center' },
  hero: { backgroundColor: B.high, overflow: 'hidden' },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 55%, rgba(0,0,0,0.35) 100%)',
  },
  heroTop: { position: 'absolute', left: 16, right: 16, flexDirection: 'row' },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBottom: { position: 'absolute', left: 16, bottom: 14 },
  cuisinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  identity: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  locationCard: { padding: 12, gap: 12, borderRadius: 16 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationActions: { flexDirection: 'row', gap: 8 },
  locBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  locBtnPrimary: { backgroundColor: B.primaryContainer, boxShadow: '0 4px 10px rgba(255,96,0,0.25)' },
  locBtnSecondary: { backgroundColor: B.citrusFill },
  hoursRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 7 },
  hoursToday: { backgroundColor: B.citrusFill },
  dish: { flexDirection: 'row', gap: 12, padding: 12 },
  dishBody: { flex: 1, gap: 4 },
  dishTop: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  dishMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', paddingTop: 2 },
  dishPass: { alignSelf: 'flex-start', marginTop: 4, height: 34 },
  hint: { color: B.onSurfaceVariant, textAlign: 'center', paddingTop: 10 },
});
