// Bottom sheets for Your Library (Design C): the + "Create" sheet, Sort by, and the ••• menus
// for a playlist and for a dish in a playlist. Each is a form sheet route (see app/_layout.tsx).
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { showToast } from '@/components/toast';
import {
  deletePlaylist,
  dishCount,
  removeDishFromPlaylist,
  setLibrarySort,
  SORT_LABELS,
  useLibrary,
  usePlaylist,
  type LibrarySort,
} from '@/lib/playlists';
import { B, T } from '@/screens/b/theme';

import { DishSquare, PlaylistCover, SheetBody, SheetOption } from './library-parts';

/** The + sheet: like Spotify's Create sheet. Only Playlist works for now. */
export function CreateSheet() {
  return (
    <SheetBody>
      <SheetOption
        icon="format_list_bulleted"
        title="Playlist"
        subtitle="Make a list of dishes"
        onPress={() => router.replace('/playlist/name')}
      />
      <SheetOption icon="group" title="Shared playlist" subtitle="Build a list together with friends" soon />
      <SheetOption icon="shuffle" title="Blend" subtitle="Mix your friends’ tastes into one list" soon />
      <SheetOption icon="folder" title="Folder" subtitle="Organize your playlists" soon />
    </SheetBody>
  );
}

export function SortSheet() {
  const { sort } = useLibrary();
  const choose = (value: LibrarySort) => {
    setLibrarySort(value);
    router.back();
  };
  return (
    <SheetBody>
      <Text style={[T.headline, styles.sheetTitle]}>Sort by</Text>
      {(Object.keys(SORT_LABELS) as LibrarySort[]).map((value) => (
        <SheetOption
          key={value}
          icon={value === 'alpha' ? 'format_list_bulleted' : value === 'added' ? 'add' : 'schedule'}
          title={SORT_LABELS[value]}
          checked={sort === value}
          onPress={() => choose(value)}
        />
      ))}
    </SheetBody>
  );
}

/** ••• on a playlist page: Add dishes, Rename, Delete (tap twice to confirm). */
export function PlaylistOptionsSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const playlist = usePlaylist(id);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(t);
  }, [armed]);

  if (!playlist) return <SheetBody>{null}</SheetBody>;

  const remove = () => {
    if (!armed) return setArmed(true);
    const name = playlist.name;
    // Close the sheet and the deleted playlist's page together.
    router.dismissTo('/library');
    deletePlaylist(playlist.id);
    showToast(`Deleted ${name}`, '🗑️');
  };

  return (
    <SheetBody>
      <View style={styles.header}>
        <PlaylistCover dishes={playlist.dishes} size={52} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
            {playlist.name}
          </Text>
          <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>Playlist · {dishCount(playlist.dishes.length)}</Text>
        </View>
      </View>
      <SheetOption icon="add" title="Add dishes" onPress={() => router.replace({ pathname: '/playlist/add-dishes', params: { id: playlist.id } })} />
      <SheetOption icon="edit" title="Rename" onPress={() => router.replace({ pathname: '/playlist/name', params: { id: playlist.id } })} />
      <SheetOption
        icon="delete"
        title={armed ? 'Tap again to delete' : 'Delete playlist'}
        subtitle={armed ? 'This can’t be undone' : undefined}
        destructive
        onPress={remove}
      />
    </SheetBody>
  );
}

/** ••• on a dish in a playlist: see where it ranks, or remove it. */
export function DishOptionsSheet() {
  const { id, dishId } = useLocalSearchParams<{ id: string; dishId: string }>();
  const playlist = usePlaylist(id);
  const dish = playlist?.dishes.find((d) => d.dish_id === dishId);
  if (!playlist || !dish) return <SheetBody>{null}</SheetBody>;

  return (
    <SheetBody>
      <View style={styles.header}>
        <DishSquare image={dish.image} emoji={dish.emoji} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
            {dish.name}
          </Text>
          <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
            {dish.restaurant_name}
          </Text>
        </View>
      </View>
      <SheetOption
        icon="military_tech"
        title="See where it ranks"
        subtitle={`Every ${dish.name} in Salem, best rated first`}
        onPress={() => router.replace({ pathname: '/dish/[name]', params: { name: dish.name } })}
      />
      <SheetOption
        icon="remove_circle"
        title="Remove from this playlist"
        destructive
        onPress={() => {
          removeDishFromPlaylist(playlist.id, dish.dish_id);
          router.back();
          showToast(`Removed from ${playlist.name}`);
        }}
      />
    </SheetBody>
  );
}

const styles = StyleSheet.create({
  sheetTitle: { color: B.onSurface, paddingBottom: 6 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: B.dim,
  },
});
