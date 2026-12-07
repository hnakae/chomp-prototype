// Dish playlists for the Design C "Your Library" tab. They're saved on this phone only (or in the
// browser on web) through localStorage, so they need no database change. Each entry keeps the
// dish's name, restaurant and photo so a playlist shows instantly; ratings load live.
import '@/lib/local-storage'; // installs localStorage on iOS/Android

import { useSyncExternalStore } from 'react';

export type PlaylistDish = {
  dish_id: string;
  name: string;
  restaurant_id: string;
  restaurant_name: string;
  emoji: string;
  image: string | null;
  /** When the dish was added (ms since 1970). */
  added_at: number;
};

/** What a screen passes in to add a dish. */
export type DishSnapshot = Omit<PlaylistDish, 'added_at'>;

export type Playlist = {
  id: string;
  name: string;
  dishes: PlaylistDish[];
  created_at: number;
  /** Last time it was opened or changed, for the Recents sort. */
  used_at: number;
};

export type LibrarySort = 'recents' | 'added' | 'alpha';
export type LibraryView = 'list' | 'grid';

export const SORT_LABELS: Record<LibrarySort, string> = {
  recents: 'Recents',
  added: 'Recently added',
  alpha: 'Alphabetical',
};

/** Id of the automatic "Rated dishes" list (every dish you've rated), which isn't stored here. */
export const RATED_ID = 'rated';

type Library = { playlists: Playlist[]; sort: LibrarySort; view: LibraryView };

const KEY = 'chomp.library.v1';
const EMPTY: Library = { playlists: [], sort: 'recents', view: 'list' };

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

function load(): Library {
  try {
    const raw = storage()?.getItem(KEY);
    if (!raw) return EMPTY;
    const saved = JSON.parse(raw) as Partial<Library>;
    return {
      playlists: Array.isArray(saved.playlists) ? saved.playlists : [],
      sort: saved.sort && saved.sort in SORT_LABELS ? saved.sort : 'recents',
      view: saved.view === 'grid' ? 'grid' : 'list',
    };
  } catch {
    return EMPTY;
  }
}

// Read lazily so server rendering (web) never touches storage.
let library: Library | null = null;
const listeners = new Set<() => void>();

function current(): Library {
  library ??= load();
  return library;
}

function save(next: Library) {
  library = next;
  try {
    storage()?.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or unavailable: keep the change for this session only.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function update(id: string, change: (p: Playlist) => Playlist) {
  const lib = current();
  save({ ...lib, playlists: lib.playlists.map((p) => (p.id === id ? { ...change(p), used_at: Date.now() } : p)) });
}

// --- Hooks ---------------------------------------------------------------------------------

export function useLibrary(): Library {
  return useSyncExternalStore(subscribe, current, () => EMPTY);
}

export function usePlaylist(id: string | undefined): Playlist | undefined {
  return useLibrary().playlists.find((p) => p.id === id);
}

/** True when the dish is in at least one playlist. */
export function useInAnyPlaylist(dishId: string): boolean {
  return useLibrary().playlists.some((p) => p.dishes.some((d) => d.dish_id === dishId));
}

// --- Changes -------------------------------------------------------------------------------

/** "My dish playlist #N", with the first N that isn't taken. */
export function nextPlaylistName(): string {
  const names = new Set(current().playlists.map((p) => p.name));
  let n = current().playlists.length + 1;
  while (names.has(`My dish playlist #${n}`)) n += 1;
  return `My dish playlist #${n}`;
}

export function createPlaylist(name: string, first?: DishSnapshot): Playlist {
  const now = Date.now();
  const playlist: Playlist = {
    id: `pl_${now.toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || nextPlaylistName(),
    dishes: first ? [{ ...first, added_at: now }] : [],
    created_at: now,
    used_at: now,
  };
  const lib = current();
  save({ ...lib, playlists: [playlist, ...lib.playlists] });
  return playlist;
}

export function renamePlaylist(id: string, name: string) {
  if (name.trim()) update(id, (p) => ({ ...p, name: name.trim() }));
}

export function deletePlaylist(id: string) {
  const lib = current();
  save({ ...lib, playlists: lib.playlists.filter((p) => p.id !== id) });
}

export function addDishToPlaylist(id: string, dish: DishSnapshot) {
  update(id, (p) => (p.dishes.some((d) => d.dish_id === dish.dish_id) ? p : { ...p, dishes: [...p.dishes, { ...dish, added_at: Date.now() }] }));
}

export function removeDishFromPlaylist(id: string, dishId: string) {
  update(id, (p) => ({ ...p, dishes: p.dishes.filter((d) => d.dish_id !== dishId) }));
}

/** Moves the playlist to the top of the Recents sort. */
export function markPlaylistOpened(id: string) {
  update(id, (p) => p);
}

export function setLibrarySort(sort: LibrarySort) {
  save({ ...current(), sort });
}

export function setLibraryView(view: LibraryView) {
  save({ ...current(), view });
}

export function sortPlaylists(playlists: Playlist[], sort: LibrarySort): Playlist[] {
  const sorted = [...playlists];
  if (sort === 'alpha') return sorted.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'added') return sorted.sort((a, b) => b.created_at - a.created_at);
  return sorted.sort((a, b) => b.used_at - a.used_at);
}

/** "1 dish", "6 dishes". */
export function dishCount(n: number) {
  return `${n} ${n === 1 ? 'dish' : 'dishes'}`;
}
