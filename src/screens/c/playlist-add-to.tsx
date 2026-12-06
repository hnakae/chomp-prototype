// Add to playlist — Design C: opened from the ⊕ on a dish ranking row. Tap a playlist to add or
// remove the dish, or start a new playlist with it.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { showToast } from '@/components/toast';
import {
  addDishToPlaylist,
  createPlaylist,
  dishCount,
  nextPlaylistName,
  removeDishFromPlaylist,
  sortPlaylists,
  useLibrary,
} from '@/lib/playlists';
import { B, T } from '@/screens/b/theme';

import { DishSquare, PlaylistCover, snapshotFromParams } from './library-parts';

export default function PlaylistAddToC() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  // Read once: the params don't change while this screen is open.
  const [dish] = useState(() => snapshotFromParams(params));
  const { playlists } = useLibrary();
  // Keep the order steady while the diner taps (adding a dish would move it to the top of Recents).
  const [order] = useState(() => sortPlaylists(playlists, 'recents').map((p) => p.id));
  const byId = new Map(playlists.map((p) => [p.id, p]));
  const shown = [...playlists.filter((p) => !order.includes(p.id)), ...order.flatMap((id) => byId.get(id) ?? [])];

  if (!dish) return null;

  const createWithDish = () => {
    const playlist = createPlaylist(nextPlaylistName(), dish);
    showToast(`Added to ${playlist.name}`, '✅');
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <Text style={[T.headline, { color: B.onSurface, flex: 1 }]}>Add to playlist</Text>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.back()}>
          <Text style={[T.headline, { color: B.primaryContainer }]}>Done</Text>
        </Pressable>
      </View>

      <View style={styles.dish}>
        <DishSquare image={dish.image} emoji={dish.emoji} size={48} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[T.body, { color: B.onSurface, fontWeight: '600' }]} numberOfLines={1}>
            {dish.name}
          </Text>
          <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
            {dish.restaurant_name}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Pressable accessibilityRole="button" onPress={createWithDish} style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
          <View style={styles.newCover}>
            <Icon name="add" size={26} color={B.white} />
          </View>
          <Text style={[T.body, { color: B.onSurface, fontWeight: '600', flex: 1 }]}>New playlist</Text>
        </Pressable>

        {shown.map((p) => {
          const added = p.dishes.some((d) => d.dish_id === dish.dish_id);
          const toggle = () => {
            if (added) removeDishFromPlaylist(p.id, dish.dish_id);
            else addDishToPlaylist(p.id, dish);
          };
          return (
            <Pressable
              key={p.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: added }}
              accessibilityLabel={`${p.name}, ${dishCount(p.dishes.length)}`}
              onPress={toggle}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
              <PlaylistCover dishes={p.dishes} size={56} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[T.body, { color: B.onSurface, fontWeight: '500' }]} numberOfLines={1}>
                  {p.name}
                </Text>
                <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>{dishCount(p.dishes.length)}</Text>
              </View>
              <Icon name={added ? 'check_circle' : 'playlist_add'} size={26} color={added ? B.primaryContainer : B.outline} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 10 },
  dish: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: B.low,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 8 },
  newCover: { width: 56, height: 56, borderRadius: 6, backgroundColor: B.primaryContainer, alignItems: 'center', justifyContent: 'center' },
});
