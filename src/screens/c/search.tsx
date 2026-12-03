// Search — Design C. Dishes: type a food (e.g. "taco") -> every matching dish at every
// restaurant that serves it, best rated first; tap one -> that dish ranked across restaurants.
// Places: type a restaurant name -> its page with dishes ranked by rating.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { useDbQuery } from '@/db/client';
import {
  searchDishItems,
  searchRestaurants,
  suggestDishes,
  type DishItem,
  type DishSuggestion,
  type RestaurantSummary,
} from '@/db/queries';
import { formatRating } from '@/lib/format';
import { B, T } from '@/screens/b/theme';
import { goBack, Separator } from '@/screens/b/ui';

import { Highlight, OpenStatusText, RatingBadge, Segmented } from './parts';

type Mode = 'dishes' | 'places';

export default function SearchC() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>('dishes');
  const [query, setQuery] = useState('');
  const q = query.trim();

  // Empty box: popular dishes. Typing: each matching dish at each restaurant, best rated first.
  const popular = useDbQuery('search-popular-dishes', () => suggestDishes(''));
  const items = useDbQuery(`dish-items:${q.toLowerCase()}`, () => (q ? searchDishItems(q) : Promise.resolve<DishItem[]>([])));
  const places = useDbQuery(`place:${q.toLowerCase()}`, () => searchRestaurants(q));

  const openDish = (name: string) => router.push({ pathname: '/dish/[name]', params: { name } });
  const openPlace = (id: string) => router.push({ pathname: '/restaurant/[id]', params: { id } });

  // The keyboard's Search key opens the top result, which for dishes is the best rated.
  const submit = () => {
    if (mode === 'dishes') {
      const top = q ? items.data?.[0]?.name : popular.data?.[0]?.name;
      if (top) openDish(top);
    }
    if (mode === 'places' && places.data?.[0]) openPlace(places.data[0].id);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} onPress={() => goBack('/home')} style={styles.back}>
          <Icon name="arrow_back_ios_new" size={20} color={B.primaryContainer} />
        </Pressable>
        <View style={styles.field}>
          <Icon name="search" size={19} color={B.outline} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={submit}
            placeholder={mode === 'dishes' ? 'Search a food, e.g. taco' : 'Search a restaurant name'}
            placeholderTextColor={B.outline}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="never"
            style={[T.body, styles.input]}
            accessibilityLabel={mode === 'dishes' ? 'Search dishes' : 'Search restaurants'}
          />
          {query.length > 0 && (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setQuery('')}>
              <Icon name="cancel" size={18} color={B.outline} />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.segmentWrap}>
        <Segmented<Mode>
          value={mode}
          onChange={setMode}
          options={[
            { value: 'dishes', label: 'Dishes' },
            { value: 'places', label: 'Places' },
          ]}
        />
      </View>

      {mode === 'dishes' && q ? (
        <FlatList
          data={items.data ?? []}
          keyExtractor={(d) => d.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          ListHeaderComponent={<Text style={[T.footnote, styles.listLabel]}>Matching dishes · best rated first</Text>}
          ItemSeparatorComponent={() => <Separator inset={64} />}
          ListEmptyComponent={items.loading ? undefined : <Empty text={`No dishes match “${q}”`} />}
          renderItem={({ item }) => <DishItemRow item={item} query={q} onPress={() => openDish(item.name)} />}
          style={styles.list}
        />
      ) : mode === 'dishes' ? (
        <FlatList
          data={popular.data ?? []}
          keyExtractor={(d) => d.name}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          ListHeaderComponent={<Text style={[T.footnote, styles.listLabel]}>Popular dishes in Salem</Text>}
          ItemSeparatorComponent={() => <Separator inset={64} />}
          renderItem={({ item }) => <DishRow item={item} query={q} onPress={() => openDish(item.name)} />}
          style={styles.list}
        />
      ) : (
        <FlatList
          data={places.data ?? []}
          keyExtractor={(r) => r.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          ListHeaderComponent={<Text style={[T.footnote, styles.listLabel]}>{q ? 'Matching places' : 'All places in Salem'}</Text>}
          ItemSeparatorComponent={() => <Separator inset={76} />}
          ListEmptyComponent={places.loading ? undefined : <Empty text={`No restaurants match “${q}”`} />}
          renderItem={({ item }) => <PlaceRow item={item} query={q} onPress={() => openPlace(item.id)} />}
          style={styles.list}
        />
      )}
    </View>
  );
}

/** One dish at one restaurant. Tapping opens that dish ranked across every place that serves it. */
function DishItemRow({ item, query, onPress }: { item: DishItem; query: string; onPress: () => void }) {
  const rating = item.rating_count > 0 ? `rated ${formatRating(item.avg_rating)}` : 'new, no ratings yet';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name} at ${item.restaurant_name}, ${rating}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.rowIcon}>
        <Text style={{ fontSize: 18 }}>{item.emoji}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Highlight text={item.name} query={query} style={[T.body, { color: B.onSurface }]} />
        <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
          {item.restaurant_name}
        </Text>
      </View>
      <RatingBadge avg={item.avg_rating} count={item.rating_count} />
      <Icon name="chevron_right" size={18} color={B.outlineVariant} />
    </Pressable>
  );
}

function DishRow({ item, query, onPress }: { item: DishSuggestion; query: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, at ${item.spots} ${item.spots === 1 ? 'spot' : 'spots'}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.rowIcon}>
        <Icon name="restaurant" size={18} color={B.primaryContainer} />
      </View>
      <View style={{ flex: 1 }}>
        <Highlight text={item.name} query={query} style={[T.body, { color: B.onSurface }]} />
        <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>
          {item.spots} {item.spots === 1 ? 'spot' : 'spots'} · best <Text style={{ color: B.accent, fontWeight: '700' }}>★ {item.best.toFixed(1)}</Text>
        </Text>
      </View>
      <Icon name="chevron_right" size={18} color={B.outlineVariant} />
    </Pressable>
  );
}

function PlaceRow({ item, query, onPress }: { item: RestaurantSummary; query: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.name}`} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Image source={item.image} style={styles.placeThumb} contentFit="cover" accessible={false} />
      <View style={{ flex: 1, gap: 2 }}>
        <Highlight text={item.name} query={query} style={[T.headline, { color: B.onSurface }]} />
        <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
          {item.emoji} {item.cuisine} · {item.area} · {item.distance}
        </Text>
        <OpenStatusText hours={item.hours} compact />
      </View>
      <Icon name="chevron_right" size={18} color={B.outlineVariant} />
    </Pressable>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 32 }}>🥑</Text>
      <Text style={[T.subheadline, { color: B.onSurfaceVariant, textAlign: 'center' }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  top: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  back: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  field: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: B.container,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 6,
    marginRight: 8,
  },
  input: { flex: 1, height: '100%', color: B.onSurface, paddingVertical: 0 },
  segmentWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  list: { flex: 1 },
  listLabel: {
    color: B.onSurfaceVariant,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  pressed: { backgroundColor: B.low },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeThumb: { width: 48, height: 48, borderRadius: 12, backgroundColor: B.container },
  empty: { alignItems: 'center', gap: 8, paddingTop: 48, paddingHorizontal: 32 },
});
