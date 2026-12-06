// Add dishes — Design C: search a food (the same search as the Search screen) and tap ⊕ to add
// each dish to the playlist. A check shows dishes already in it; tapping it removes the dish.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { useDbQuery } from '@/db/client';
import { searchDishItems, suggestDishes, type DishItem } from '@/db/queries';
import { addDishToPlaylist, removeDishFromPlaylist, usePlaylist } from '@/lib/playlists';
import { B, T } from '@/screens/b/theme';

import { DishSquare } from './library-parts';
import { Highlight, RatingBadge } from './parts';

export default function PlaylistAddDishesC() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const playlist = usePlaylist(id);
  const [query, setQuery] = useState('');
  const q = query.trim();
  const popular = useDbQuery('add-dishes-popular', () => suggestDishes(''));
  const results = useDbQuery(`add-dishes:${q.toLowerCase()}`, () => (q ? searchDishItems(q) : Promise.resolve<DishItem[]>([])));
  const inPlaylist = new Set(playlist?.dishes.map((d) => d.dish_id));

  const toggle = (dish: DishItem) => {
    if (!playlist) return;
    if (inPlaylist.has(dish.id)) removeDishFromPlaylist(playlist.id, dish.id);
    else
      addDishToPlaylist(playlist.id, {
        dish_id: dish.id,
        name: dish.name,
        restaurant_id: dish.restaurant_id,
        restaurant_name: dish.restaurant_name,
        emoji: dish.emoji,
        image: dish.image,
      });
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[T.headline, { color: B.onSurface }]}>Add dishes</Text>
          {playlist ? (
            <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
              to {playlist.name}
            </Text>
          ) : null}
        </View>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.back()}>
          <Text style={[T.headline, { color: B.primaryContainer }]}>Done</Text>
        </Pressable>
      </View>

      <View style={styles.searchField}>
        <Icon name="search" size={18} color={B.onSurfaceVariant} />
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Search a food, e.g. taco"
          placeholderTextColor={B.outline}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search a food"
          style={[T.body, styles.searchInput]}
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setQuery('')}>
            <Icon name="cancel" size={18} color={B.outline} />
          </Pressable>
        ) : null}
      </View>

      {q ? (
        <FlatList
          data={results.data ?? []}
          keyExtractor={(d) => d.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => <ResultRow dish={item} query={q} added={inPlaylist.has(item.id)} onToggle={() => toggle(item)} />}
          ListEmptyComponent={
            results.loading ? undefined : <Text style={[T.subheadline, styles.note]}>No dishes match “{q}”</Text>
          }
        />
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.suggestions}>
          <Text style={[T.footnote, { color: B.onSurfaceVariant, fontWeight: '600' }]}>POPULAR FOODS</Text>
          <View style={styles.chips}>
            {(popular.data ?? []).map((s) => (
              <Pressable key={s.name} accessibilityRole="button" onPress={() => setQuery(s.name)} style={styles.chip}>
                <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '500' }]}>{s.name}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function ResultRow({ dish, query, added, onToggle }: { dish: DishItem; query: string; added: boolean; onToggle: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${dish.name} at ${dish.restaurant_name}`}
      accessibilityHint={added ? 'Removes it from the playlist' : 'Adds it to the playlist'}
      accessibilityState={{ selected: added }}
      onPress={onToggle}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
      <DishSquare image={dish.image} emoji={dish.emoji} size={48} />
      <View style={{ flex: 1, gap: 2 }}>
        <Highlight text={dish.name} query={query} style={[T.body, { color: B.onSurface }]} />
        <View style={styles.meta}>
          <Text style={[T.footnote, { color: B.onSurfaceVariant, flexShrink: 1 }]} numberOfLines={1}>
            {dish.restaurant_name}
          </Text>
          <RatingBadge avg={dish.avg_rating} count={dish.rating_count} />
        </View>
      </View>
      <Icon name={added ? 'check_circle' : 'playlist_add'} size={28} color={added ? B.primaryContainer : B.onSurfaceVariant} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 10 },
  searchField: {
    height: 42,
    marginHorizontal: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: B.container,
  },
  searchInput: { flex: 1, color: B.onSurface, paddingVertical: 0 },
  suggestions: { padding: 16, gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: B.container, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  note: { color: B.onSurfaceVariant, textAlign: 'center', paddingTop: 32 },
});
