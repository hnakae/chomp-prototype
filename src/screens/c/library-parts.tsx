// Pieces shared by the Design C "Your Library" screens and sheets.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { showToast } from '@/components/toast';
import { useInAnyPlaylist, type DishSnapshot } from '@/lib/playlists';
import { B, T } from '@/screens/b/theme';

/** iOS 26+ draws form sheets in Liquid Glass when the screen background is transparent. */
export const glassSheets = Platform.OS === 'ios' && Number.parseInt(String(Platform.Version), 10) >= 26;

type CoverDish = { image: string | null; emoji: string };

/**
 * A playlist's square cover: one photo for 1–3 dishes, a 2×2 mosaic for 4 or more, a fork and
 * knife when empty. The automatic "Rated dishes" list gets an orange star cover.
 */
export function PlaylistCover({
  dishes,
  size,
  rated,
  style,
}: {
  dishes: CoverDish[];
  size: number;
  rated?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const box = [styles.cover, { width: size, height: size, borderRadius: Math.max(6, size * 0.06) }, style];
  if (rated) {
    return (
      <View style={[box, { backgroundColor: B.primaryContainer }]}>
        <Icon name="star" size={size * 0.42} color={B.white} />
      </View>
    );
  }
  if (dishes.length === 0) {
    return (
      <View style={[box, { backgroundColor: B.container }]}>
        <Icon name="restaurant" size={size * 0.38} color={B.onSurfaceVariant} />
      </View>
    );
  }
  if (dishes.length < 4) {
    return (
      <View style={box}>
        <CoverTile dish={dishes[0]} size={size} />
      </View>
    );
  }
  return (
    <View style={[box, styles.mosaic]}>
      {dishes.slice(0, 4).map((d, i) => (
        <CoverTile key={i} dish={d} size={size / 2} />
      ))}
    </View>
  );
}

function CoverTile({ dish, size }: { dish: CoverDish; size: number }) {
  return (
    <View style={[styles.tile, { width: size, height: size }]}>
      {dish.image ? (
        <Image source={dish.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} accessible={false} />
      ) : (
        <Text style={{ fontSize: size * 0.5 }}>{dish.emoji}</Text>
      )}
    </View>
  );
}

/** Sheet content wrapper: Liquid Glass on iOS 26+, the app surface elsewhere. */
export function SheetBody({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }, !glassSheets && { backgroundColor: B.surface }]}>
      {children}
    </View>
  );
}

/** One row in a bottom sheet, like Spotify's "Create" sheet: round icon, title, one-line description. */
export function SheetOption({
  icon,
  title,
  subtitle,
  onPress,
  soon,
  destructive,
  checked,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  /** Shown with a Coming soon tag; tapping explains instead of acting. */
  soon?: boolean;
  destructive?: boolean;
  checked?: boolean;
}) {
  const color = destructive ? B.error : B.onSurface;
  const press = soon ? () => showToast(`${title} is coming soon`, '🛠️') : onPress;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={soon ? `${title}, coming soon` : title}
      accessibilityHint={subtitle}
      accessibilityState={checked === undefined ? undefined : { selected: checked }}
      onPress={press}
      style={({ pressed }) => [styles.option, pressed && { opacity: 0.6 }]}>
      <View style={[styles.optionIcon, soon && { opacity: 0.55 }]}>
        <Icon name={icon} size={22} color={destructive ? B.error : B.onSurface} />
      </View>
      <View style={{ flex: 1, gap: 2, opacity: soon ? 0.55 : 1 }}>
        <View style={styles.optionTitleRow}>
          <Text style={[T.headline, { color }]}>{title}</Text>
          {soon && (
            <View style={styles.soon}>
              <Text style={[T.caption2, { color: B.onSurfaceVariant }]}>Coming soon</Text>
            </View>
          )}
        </View>
        {subtitle ? <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{subtitle}</Text> : null}
      </View>
      {checked && <Icon name="check" size={20} color={B.primaryContainer} />}
    </Pressable>
  );
}

/** Small square thumbnail for a dish row: its photo, or the restaurant's emoji. */
export function DishSquare({ image, emoji, size = 52 }: { image: string | null; emoji: string; size?: number }) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: 6 }]}>
      {image ? (
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} accessible={false} />
      ) : (
        <Text style={{ fontSize: size * 0.5 }}>{emoji}</Text>
      )}
    </View>
  );
}

/** The ⊕ on a dish row that opens "Add to playlist". Turns into a check once the dish is saved. */
export function AddToPlaylistButton({ dish }: { dish: DishSnapshot }) {
  const saved = useInAnyPlaylist(dish.dish_id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${saved ? 'Change playlists for' : 'Add to a playlist:'} ${dish.name} at ${dish.restaurant_name}`}
      hitSlop={8}
      onPress={() => router.push({ pathname: '/playlist/add-to', params: { ...dish, image: dish.image ?? '' } })}
      style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.6 }]}>
      <Icon name={saved ? 'check_circle' : 'playlist_add'} size={28} color={saved ? B.primaryContainer : B.onSurfaceVariant} />
    </Pressable>
  );
}

/** Route params for a dish (strings only) → a dish snapshot. */
export function snapshotFromParams(p: Record<string, string | string[] | undefined>): DishSnapshot | null {
  const s = (k: string) => (typeof p[k] === 'string' ? (p[k] as string) : '');
  if (!s('dish_id')) return null;
  return {
    dish_id: s('dish_id'),
    name: s('name'),
    restaurant_id: s('restaurant_id'),
    restaurant_name: s('restaurant_name'),
    emoji: s('emoji'),
    image: s('image') || null,
  };
}

const styles = StyleSheet.create({
  cover: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: B.low },
  mosaic: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: B.low },
  sheet: { paddingTop: 28, paddingHorizontal: 20, gap: 4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(120,120,128,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  soon: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: 'rgba(120,120,128,0.16)' },
  addBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
