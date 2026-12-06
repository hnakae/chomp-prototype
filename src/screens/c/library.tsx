// Your Library — Design C: the diner's dish playlists, laid out like Spotify's Your Library.
// Search and + in the header, filter chips, a sort row with a list/grid toggle, and the
// automatic "Rated dishes" list pinned on top.
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { useDbQuery } from '@/db/client';
import { listMyRatedDishes, type RatedDish } from '@/db/queries';
import { dishCount, RATED_ID, setLibraryView, SORT_LABELS, sortPlaylists, useLibrary, type Playlist } from '@/lib/playlists';
import { B, T } from '@/screens/b/theme';
import { TabHeader } from '@/screens/b/ui';

import { PlaylistCover } from './library-parts';
import { AvocadoLogo, goDinerHome } from './parts';

type Filter = 'playlists' | 'rated';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'playlists', label: 'Playlists' },
  { value: 'rated', label: 'Rated' },
];

type Item =
  | { kind: 'rated'; id: string; name: string; dishes: RatedDish[] }
  | { kind: 'playlist'; id: string; name: string; playlist: Playlist };

const GRID_COLUMNS = 3;
const GRID_GAP = 12;
const SIDE = 16;

export default function LibraryC() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const { playlists, sort, view } = useLibrary();
  const [filter, setFilter] = useState<Filter | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const rated = useDbQuery(`rated-dishes:${user?.id ?? ''}`, () => (user ? listMyRatedDishes(user.id) : Promise.resolve<RatedDish[]>([])));

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (name: string, dishNames: string[]) =>
      !q || name.toLowerCase().includes(q) || dishNames.some((d) => d.toLowerCase().includes(q));

    const list: Item[] = [];
    // Pinned on top, like Spotify's Liked Songs. Only for signed-in diners.
    if (user && filter !== 'playlists') {
      const dishes = rated.data ?? [];
      if (matches('Rated dishes', dishes.map((d) => d.name))) list.push({ kind: 'rated', id: RATED_ID, name: 'Rated dishes', dishes });
    }
    if (filter !== 'rated') {
      for (const p of sortPlaylists(playlists, sort)) {
        if (matches(p.name, p.dishes.map((d) => d.name))) list.push({ kind: 'playlist', id: p.id, name: p.name, playlist: p });
      }
    }
    return list;
  }, [query, user, filter, rated.data, playlists, sort]);

  const grid = view === 'grid';
  const tile = (width - SIDE * 2 - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;
  const showEmpty = playlists.length === 0 && filter !== 'rated' && !query.trim();

  const closeSearch = () => {
    setSearching(false);
    setQuery('');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {searching ? (
        <View style={styles.searchHeader}>
          <View style={styles.searchField}>
            <Icon name="search" size={18} color={B.onSurfaceVariant} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search your library"
              placeholderTextColor={B.outline}
              returnKeyType="search"
              autoCorrect={false}
              accessibilityLabel="Search your library"
              style={[T.body, styles.searchInput]}
            />
            {query ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setQuery('')}>
                <Icon name="cancel" size={18} color={B.outline} />
              </Pressable>
            ) : null}
          </View>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={closeSearch}>
            <Text style={[T.body, { color: B.primaryContainer, fontWeight: '600' }]}>Cancel</Text>
          </Pressable>
        </View>
      ) : (
        <TabHeader
          title="Your Library"
          logo={<AvocadoLogo />}
          onLogoPress={goDinerHome}
          right={
            <View style={styles.headerActions}>
              <Pressable accessibilityRole="button" accessibilityLabel="Search your library" hitSlop={8} onPress={() => setSearching(true)} style={styles.headerBtn}>
                <Icon name="search" size={24} color={B.onSurface} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Create" hitSlop={8} onPress={() => router.push('/playlist/new')} style={styles.headerBtn}>
                <Icon name="add" size={26} color={B.onSurface} />
              </Pressable>
            </View>
          }
        />
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipsBar}>
        {filter && (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear filter" onPress={() => setFilter(null)} style={[styles.chip, styles.chipClear]}>
            <Icon name="close" size={16} color={B.onSurface} />
          </Pressable>
        )}
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <Pressable
              key={f.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(active ? null : f.value)}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[T.subheadline, { color: active ? B.white : B.onSurface, fontWeight: '500' }]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sortRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Sort by ${SORT_LABELS[sort]}. Change sort`} hitSlop={6} onPress={() => router.push('/playlist/sort')} style={styles.sortBtn}>
          <Icon name="swap_vert" size={18} color={B.onSurface} />
          <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '500' }]}>{SORT_LABELS[sort]}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={grid ? 'Show as list' : 'Show as grid'}
          hitSlop={8}
          onPress={() => setLibraryView(grid ? 'list' : 'grid')}>
          <Icon name={grid ? 'view_list' : 'grid_view'} size={22} color={B.onSurface} />
        </Pressable>
      </View>

      <FlatList
        key={grid ? 'grid' : 'list'}
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={grid ? GRID_COLUMNS : 1}
        columnWrapperStyle={grid ? { gap: GRID_GAP } : undefined}
        contentContainerStyle={[styles.listContent, grid && { gap: 18 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        renderItem={({ item }) => (grid ? <GridTile item={item} size={tile} /> : <ListRow item={item} />)}
        ListEmptyComponent={
          query.trim() ? (
            <Text style={[T.subheadline, styles.emptyText]}>Nothing in your library matches “{query.trim()}”</Text>
          ) : filter === 'rated' && !user ? (
            <Text style={[T.subheadline, styles.emptyText]}>Sign in to see the dishes you’ve rated.</Text>
          ) : undefined
        }
        ListFooterComponent={showEmpty ? <EmptyLibrary /> : undefined}
      />
    </View>
  );
}

function openItem(item: Item) {
  router.push({ pathname: '/playlist/[id]', params: { id: item.id } });
}

function itemCover(item: Item) {
  return item.kind === 'rated' ? [] : item.playlist.dishes;
}

function itemSubtitle(item: Item) {
  return item.kind === 'rated' ? `Your ratings · ${dishCount(item.dishes.length)}` : `Playlist · ${dishCount(item.playlist.dishes.length)}`;
}

function ListRow({ item }: { item: Item }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${itemSubtitle(item)}`}
      onPress={() => openItem(item)}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
      <PlaylistCover dishes={itemCover(item)} size={64} rated={item.kind === 'rated'} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[T.body, { color: B.onSurface, fontWeight: '500' }]} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.subtitleRow}>
          {item.kind === 'rated' && <Icon name="push_pin" size={14} color={B.primaryContainer} />}
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, flexShrink: 1 }]} numberOfLines={1}>
            {itemSubtitle(item)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function GridTile({ item, size }: { item: Item; size: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${itemSubtitle(item)}`}
      onPress={() => openItem(item)}
      style={({ pressed }) => [{ width: size, gap: 6 }, pressed && { opacity: 0.6 }]}>
      <PlaylistCover dishes={itemCover(item)} size={size} rated={item.kind === 'rated'} />
      <View style={{ gap: 1 }}>
        <Text style={[T.footnote, { color: B.onSurface, fontWeight: '600' }]} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.subtitleRow}>
          {item.kind === 'rated' && <Icon name="push_pin" size={11} color={B.primaryContainer} />}
          <Text style={[T.caption1, { color: B.onSurfaceVariant, flexShrink: 1, fontWeight: '400' }]} numberOfLines={1}>
            {itemSubtitle(item)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function EmptyLibrary() {
  return (
    <View style={styles.empty}>
      <Text style={[T.title3, { color: B.onSurface, textAlign: 'center' }]}>Make your first dish playlist</Text>
      <Text style={[T.subheadline, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
        Keep the dishes you love, or want to try, together in one list.
      </Text>
      <Pressable accessibilityRole="button" onPress={() => router.push('/playlist/new')} style={({ pressed }) => [styles.emptyBtn, pressed && { opacity: 0.85 }]}>
        <Text style={[T.headline, { color: B.white }]}>Create playlist</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  searchHeader: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: SIDE },
  searchField: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: B.container,
  },
  searchInput: { flex: 1, color: B.onSurface, paddingVertical: 0 },
  chipsBar: { flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: SIDE, paddingVertical: 6 },
  chip: { height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: B.container, alignItems: 'center', justifyContent: 'center' },
  chipClear: { width: 32, paddingHorizontal: 0 },
  chipActive: { backgroundColor: B.primaryContainer },
  sortRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SIDE, paddingTop: 14, paddingBottom: 8 },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listContent: { paddingHorizontal: SIDE, paddingTop: 6, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  subtitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  emptyText: { color: B.onSurfaceVariant, textAlign: 'center', paddingTop: 32 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 36, paddingHorizontal: 24 },
  emptyBtn: { marginTop: 8, height: 46, paddingHorizontal: 24, borderRadius: 23, backgroundColor: B.primaryContainer, alignItems: 'center', justifyContent: 'center' },
});
