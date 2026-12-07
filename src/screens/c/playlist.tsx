// Playlist — Design C: one dish playlist (or the automatic "Rated dishes" list). Big cover,
// name, Add dishes, and every dish with its business and live rating.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { useDbQuery } from '@/db/client';
import { dishItemsByIds, listMyRatedDishes, type RatedDish } from '@/db/queries';
import { dishCount, markPlaylistOpened, RATED_ID, usePlaylist, type Playlist, type PlaylistDish } from '@/lib/playlists';
import { B, T } from '@/screens/b/theme';
import { NavBar } from '@/screens/b/ui';

import { DishSquare, PlaylistCover } from './library-parts';
import { MyRatingChip, RatingBadge } from './parts';

export default function PlaylistC() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return id === RATED_ID ? <RatedDishes /> : <UserPlaylist id={id} />;
}

function UserPlaylist({ id }: { id: string }) {
  const playlist = usePlaylist(id);

  useEffect(() => {
    markPlaylistOpened(id);
  }, [id]);

  if (!playlist) {
    return (
      <Screen>
        <Text style={[T.subheadline, styles.note]}>This playlist was deleted.</Text>
      </Screen>
    );
  }
  return <PlaylistBody playlist={playlist} />;
}

function PlaylistBody({ playlist }: { playlist: Playlist }) {
  const ids = playlist.dishes.map((d) => d.dish_id);
  // Live ratings; the saved name, business and photo show while they load.
  const live = useDbQuery(`playlist-dishes:${ids.join(',')}`, () => dishItemsByIds(ids));
  const ratings = new Map((live.data ?? []).map((d) => [d.id, d]));
  const addDishes = () => router.push({ pathname: '/playlist/add-dishes', params: { id: playlist.id } });

  return (
    <Screen
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`More options for ${playlist.name}`}
          hitSlop={8}
          onPress={() => router.push({ pathname: '/playlist/options', params: { id: playlist.id } })}
          style={styles.navBtn}>
          <Icon name="more_horiz" size={24} color={B.onSurface} />
        </Pressable>
      }>
      <Hero cover={<PlaylistCover dishes={playlist.dishes} size={220} />} title={playlist.name} subtitle={`Playlist · ${dishCount(playlist.dishes.length)}`}>
        <Pressable accessibilityRole="button" onPress={addDishes} style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.85 }]}>
          <Icon name="add" size={18} color={B.white} />
          <Text style={[T.subheadline, { color: B.white, fontWeight: '700' }]}>Add dishes</Text>
        </Pressable>
      </Hero>

      {playlist.dishes.length === 0 ? (
        <Text style={[T.subheadline, styles.note]}>Search a food and add the dishes you love, or want to try.</Text>
      ) : (
        playlist.dishes.map((d) => {
          const rating = ratings.get(d.dish_id);
          return (
            <DishRow
              key={d.dish_id}
              dish={d}
              rating={rating ? <RatingBadge avg={rating.avg_rating} count={rating.rating_count} /> : null}
              onMore={() => router.push({ pathname: '/playlist/dish-options', params: { id: playlist.id, dishId: d.dish_id } })}
            />
          );
        })
      )}
    </Screen>
  );
}

function RatedDishes() {
  const { user } = useAuth();
  const rated = useDbQuery(`rated-dishes:${user?.id ?? ''}`, () => (user ? listMyRatedDishes(user.id) : Promise.resolve<RatedDish[]>([])));
  const dishes = rated.data ?? [];

  return (
    <Screen>
      <Hero
        cover={<PlaylistCover dishes={[]} size={220} rated />}
        title="Rated dishes"
        subtitle={`Your ratings, best first · ${dishCount(dishes.length)}`}
      />
      {!user ? (
        <Text style={[T.subheadline, styles.note]}>Sign in to see the dishes you’ve rated.</Text>
      ) : rated.loading && !rated.data ? (
        <Text style={[T.subheadline, styles.note]}>Loading your ratings…</Text>
      ) : dishes.length === 0 ? (
        <Text style={[T.subheadline, styles.note]}>Dishes you rate after a visit show up here.</Text>
      ) : (
        dishes.map((d) => (
          <DishRow
            key={d.id}
            dish={{ dish_id: d.id, name: d.name, restaurant_id: d.restaurant_id, restaurant_name: d.restaurant_name, emoji: d.emoji, image: d.image, added_at: 0 }}
            rating={
              <>
                <MyRatingChip rating={d.my_rating} />
                <RatingBadge avg={d.avg_rating} count={d.rating_count} />
              </>
            }
          />
        ))
      )}
    </Screen>
  );
}

function Screen({ children, right }: { children: ReactNode; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar title="" background={B.surface} right={right} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>{children}</ScrollView>
    </View>
  );
}

function Hero({ cover, title, subtitle, children }: { cover: ReactNode; title: string; subtitle: string; children?: ReactNode }) {
  return (
    <View style={styles.hero}>
      <View style={styles.heroCover}>{cover}</View>
      <View style={{ gap: 4, alignSelf: 'stretch' }}>
        <Text style={[T.title1, { color: B.onSurface }]} numberOfLines={2}>
          {title}
        </Text>
        <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{subtitle}</Text>
      </View>
      {children}
    </View>
  );
}

function DishRow({ dish, rating, onMore }: { dish: PlaylistDish; rating: ReactNode; onMore?: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${dish.name} at ${dish.restaurant_name}. See where it ranks`}
        onPress={() => router.push({ pathname: '/dish/[name]', params: { name: dish.name } })}
        style={({ pressed }) => [styles.rowMain, pressed && { opacity: 0.6 }]}>
        <DishSquare image={dish.image} emoji={dish.emoji} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={[T.body, { color: B.onSurface, fontWeight: '500' }]} numberOfLines={1}>
            {dish.name}
          </Text>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant }]} numberOfLines={1}>
            {dish.restaurant_name}
          </Text>
          {rating ? <View style={styles.ratingRow}>{rating}</View> : null}
        </View>
      </Pressable>
      {onMore && (
        <Pressable accessibilityRole="button" accessibilityLabel={`More options for ${dish.name}`} hitSlop={8} onPress={onMore} style={styles.navBtn}>
          <Icon name="more_horiz" size={22} color={B.onSurfaceVariant} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  navBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center', gap: 16, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 12 },
  heroCover: { boxShadow: '0 8px 24px rgba(0,0,0,0.18)', borderRadius: 13 },
  addBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: B.primaryContainer,
  },
  note: { color: B.onSurfaceVariant, textAlign: 'center', paddingTop: 24, paddingHorizontal: 32 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 8 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
});
