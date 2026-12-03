// Home Feed — Design C: Design B layout titled "Chomp" with the Design A avocado, live data.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { useDbQuery } from '@/db/client';
import { feedRestaurants, suggestDishes, type RestaurantSummary } from '@/db/queries';
import { openLate, openStatus } from '@/lib/hours';
import { B, T, shadowSm } from '@/screens/b/theme';
import { TabHeader } from '@/screens/b/ui';

import { AvocadoLogo, goDinerHome, HeaderAccount, OpenStatusText } from './parts';

type FilterKey = 'near' | 'top' | 'open' | 'late';
const FILTERS: { key: FilterKey; label: string; icon?: IconName; emoji?: string; color?: string }[] = [
  { key: 'near', label: 'Near You', emoji: '📍' },
  { key: 'top', label: 'Top Rated', icon: 'star', color: B.accent },
  { key: 'open', label: 'Open Now', icon: 'schedule', color: B.secondary },
  { key: 'late', label: 'Late Night', icon: 'bedtime', color: B.tertiary },
];

function applyFilter(list: RestaurantSummary[], filter: FilterKey) {
  switch (filter) {
    case 'top':
      return [...list].sort((a, b) => (b.top_rating ?? 0) - (a.top_rating ?? 0));
    case 'open':
      return list.filter((r) => openStatus(r.hours).isOpen);
    case 'late':
      return list.filter((r) => openLate(r.hours));
    default:
      return list;
  }
}

export default function HomeC() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterKey>('near');
  const { data: restaurants } = useDbQuery('feed', feedRestaurants);
  const { data: popular } = useDbQuery('popular-dishes', () => suggestDishes('', 6));
  const shown = applyFilter(restaurants ?? [], filter);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader title="Chomp" logo={<AvocadoLogo />} onLogoPress={goDinerHome} right={<HeaderAccount />} />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View style={styles.searchWrap}>
          <Pressable
            accessibilityRole="search"
            accessibilityLabel="Search dishes or restaurants"
            onPress={() => router.push('/search')}
            style={({ pressed }) => [styles.search, pressed && { opacity: 0.8 }]}>
            <Icon name="search" size={20} color={B.outline} />
            <Text style={[T.subheadline, { color: B.outline, flex: 1 }]}>Search a dish or restaurant…</Text>
            <Icon name="mic" size={19} color={B.outline} />
          </Pressable>
        </View>

        {popular && popular.length > 0 && (
          <View style={styles.cravings}>
            <Text style={[T.footnote, styles.cravingsLabel]}>What are you craving?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cravingRow}>
              {popular.map((d) => (
                <Pressable
                  key={d.name}
                  accessibilityRole="button"
                  accessibilityLabel={`${d.name}, ${d.spots} spots`}
                  onPress={() => router.push({ pathname: '/dish/[name]', params: { name: d.name } })}
                  style={styles.craving}>
                  <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>{d.name}</Text>
                  <Text style={[T.caption2, { color: B.onSurfaceVariant }]}>{d.spots} spots</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((f) => {
            const active = f.key === filter;
            return (
              <Pressable
                key={f.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(f.key)}
                style={[styles.filter, active && styles.filterActive]}>
                {f.emoji ? (
                  <Text style={{ fontSize: 13 }}>{f.emoji}</Text>
                ) : (
                  <Icon name={f.icon!} size={16} color={active ? B.white : f.color} />
                )}
                <Text style={[T.caption1, { color: active ? B.white : B.onSurfaceVariant }]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHead}>
          <Text style={[T.headline, { color: B.onSurface }]}>Happening Around You</Text>
          <Text style={[T.footnote, { color: B.outline }]}>Salem, OR</Text>
        </View>

        <View style={styles.stream}>
          {shown.map((r) => (
            <FeedCard key={r.id} restaurant={r} />
          ))}
          {restaurants && shown.length === 0 && (
            <Text style={[T.subheadline, styles.empty]}>Nothing matches that filter right now.</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function FeedCard({ restaurant: r }: { restaurant: RestaurantSummary }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${r.name}`}
      onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: r.id } })}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.99 }] }]}>
      <View style={styles.media}>
        <Image source={r.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessible={false} />
        <View style={styles.mediaScrim} />
        <View style={styles.badge}>
          <Text style={{ fontSize: 13 }}>{r.emoji}</Text>
          <Text style={[T.caption2, styles.badgeText]}>{r.cuisine.toUpperCase()}</Text>
        </View>
        <View style={styles.baseline}>
          <Text style={[T.caption1, styles.meta]}>
            {r.price} • {r.area} • {r.distance}
          </Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={[T.title3, { color: B.onSurface }]}>{r.name}</Text>
        <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={2}>
          {r.blurb}
        </Text>
        {r.top_dish && r.top_rating !== null && (
          <View style={styles.topDish}>
            <Text style={[T.footnote, { color: B.onSurface, flexShrink: 1 }]} numberOfLines={1}>
              🏆 Top dish: <Text style={{ fontWeight: '600' }}>{r.top_dish}</Text>
            </Text>
            <Text style={[T.caption1, { color: B.accent, fontWeight: '700' }]}>★ {r.top_rating.toFixed(1)}</Text>
          </View>
        )}
        <OpenStatusText hours={r.hours} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  searchWrap: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 },
  search: {
    height: 44,
    borderRadius: 999,
    backgroundColor: B.container,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 6,
    boxShadow: shadowSm,
  },
  cravings: { paddingTop: 4, paddingBottom: 6, gap: 6 },
  cravingsLabel: {
    paddingHorizontal: 20,
    color: B.onSurfaceVariant,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  cravingRow: { paddingHorizontal: 16, gap: 8 },
  craving: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: B.lowest,
    boxShadow: shadowSm,
    gap: 1,
  },
  filters: { paddingHorizontal: 16, paddingVertical: 6, gap: 8 },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: B.lowest,
    boxShadow: shadowSm,
  },
  filterActive: { backgroundColor: B.primaryContainer },
  sectionHead: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stream: { paddingHorizontal: 16, paddingTop: 4, gap: 16 },
  empty: { color: B.onSurfaceVariant, textAlign: 'center', paddingVertical: 32 },
  card: {
    backgroundColor: B.lowest,
    borderRadius: 24,
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
  media: { height: 196, backgroundColor: B.dim, overflow: 'hidden' },
  mediaScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.05) 55%, rgba(0,0,0,0) 100%)',
  },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  badgeText: { color: B.onPrimaryContainer, fontWeight: '700', letterSpacing: 0.5 },
  baseline: { position: 'absolute', left: 16, right: 16, bottom: 12 },
  meta: { color: 'rgba(255,255,255,0.95)', fontWeight: '600' },
  body: { padding: 16, gap: 6 },
  topDish: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: B.low,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 2,
  },
});
