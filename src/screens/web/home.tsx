// 9. Home Feed — Web
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { restaurants, type Restaurant } from '@/data/mock';
import { wFeed, wImages } from '@/data/mock-web';

import { WebPage } from './shell';
import { R, T, W, shadowMd, shadowSm, useBreakpoints } from './theme';

const FILTERS: { key: string; label: string; icon: IconName; tag?: string }[] = [
  { key: 'near', label: 'Near You', icon: 'near_me' },
  { key: 'trending', label: 'Trending', icon: 'local_fire_department', tag: 'trending' },
  { key: 'gems', label: 'Hidden Gems', icon: 'diamond', tag: 'gems' },
];
const TAGS: Record<string, string[]> = {
  'rositas-taqueria': ['trending'],
  'yuki-noodle-bar': ['gems'],
  'stack-and-smash': ['trending'],
  'bella-notte': ['trending'],
};
const GAP = 24;

export default function HomeWeb() {
  const { md, lg } = useBreakpoints();
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState('near');
  const [query, setQuery] = useState('');

  const cols = lg ? 3 : md ? 2 : 1;
  const contentWidth = Math.min(width, 1280) - (lg ? 96 : 48);
  const colWidth = (contentWidth - GAP * (cols - 1)) / cols;

  const tag = FILTERS.find((f) => f.key === filter)?.tag;
  const q = query.trim().toLowerCase();
  const visible = restaurants.filter(
    (r) =>
      (!tag || TAGS[r.id]?.includes(tag)) &&
      (!q || r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q)),
  );

  return (
    <WebPage>
      <View style={{ gap: 32 }}>
        <View style={[styles.hero, { padding: lg ? 32 : 24 }]}>
          <View style={[styles.blob, { top: -96, right: -96, width: 288, height: 288, backgroundImage: 'radial-gradient(circle, rgba(255,107,0,0.12) 0%, rgba(255,107,0,0) 70%)' }]} />
          <View style={[styles.blob, { bottom: -96, left: -96, width: 256, height: 256, backgroundImage: 'radial-gradient(circle, rgba(195,242,124,0.3) 0%, rgba(195,242,124,0) 70%)' }]} />
          <View style={[styles.heroTop, { flexDirection: lg ? 'row' : 'column', alignItems: lg ? 'center' : 'flex-start' }]}>
            <View style={styles.heroMeta}>
              <Text style={[T.labelSm, styles.livePill]}>LIVE FEED</Text>
              <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>Updated 2m ago • Downtown & Midtown</Text>
            </View>
            <View style={styles.heroMeta}>
              <View style={styles.liveDot} />
              <Text style={[T.labelMd, { color: W.onSurfaceVariant }]}>1,291 active foodies nearby</Text>
            </View>
          </View>
          <View style={[styles.searchRow, { flexDirection: md ? 'row' : 'column', alignItems: md ? 'center' : 'stretch' }]}>
            <View style={styles.bigSearch}>
              <Icon name="search" size={22} color={W.primary} />
              <TextInput
                style={[T.bodyLg, styles.bigSearchInput]}
                placeholder="Search restaurants, dishes, cuisines..."
                placeholderTextColor={W.onSurfaceVariant}
                value={query}
                onChangeText={setQuery}
              />
              {query.length > 0 && (
                <Pressable accessibilityLabel="Clear search" onPress={() => setQuery('')}>
                  <Icon name="close" size={20} color={W.onSurfaceVariant} />
                </Pressable>
              )}
            </View>
            <View style={styles.filters}>
              {FILTERS.map((f) => {
                const active = f.key === filter;
                return (
                  <Pressable
                    key={f.key}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setFilter(f.key)}
                    style={({ hovered }) => [
                      styles.filter,
                      active ? styles.filterActive : hovered && { backgroundColor: W.high },
                    ]}>
                    <Icon name={f.icon} size={18} color={active ? W.onPrimaryContainer : W.onSurfaceVariant} />
                    <Text style={[T.labelLg, { color: active ? W.onPrimaryContainer : W.onSurfaceVariant }]}>{f.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {visible.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="restaurant" size={40} color={W.onSurfaceVariant} />
            <Text style={[T.headlineMd, { color: W.onSurface }]}>No matching spots found</Text>
            <Text style={[T.bodyMd, { color: W.onSurfaceVariant }]}>
              Try clearing your search or switching to another filter pill.
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {visible.map((r, i) => {
              const featured = i === 0 && r.id === 'rositas-taqueria' && cols > 1;
              return (
                <FeedCard
                  key={r.id}
                  restaurant={r}
                  featured={featured}
                  width={featured ? colWidth * 2 + GAP : colWidth}
                />
              );
            })}
            <RadarCard width={colWidth} />
          </View>
        )}
      </View>
    </WebPage>
  );
}

function FeedCard({ restaurant: r, featured, width }: { restaurant: Restaurant; featured: boolean; width: number }) {
  const extra = wFeed[r.id];
  const [saved, setSaved] = useState(false);
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [hovered, setHovered] = useState(false);

  return (
    <View
      style={[styles.card, { width, flexDirection: featured ? 'row' : 'column' }, hovered && { boxShadow: '0 20px 40px rgba(0,0,0,0.12)' }]}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}>
      {/* The open-restaurant target sits behind the content so Save/vote aren't nested buttons. */}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Open ${r.name}`}
        onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: r.id } })}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.media, featured ? { width: '50%', minHeight: 256 } : { height: 224 }, styles.passThrough]}>
        <View style={[StyleSheet.absoluteFill, styles.noTouch, { overflow: 'hidden' }]}>
          <Image
            source={wImages.feed[r.id]}
            style={[StyleSheet.absoluteFill, hovered && { transform: [{ scale: 1.05 }] }]}
            contentFit="cover"
            transition={200}
            accessible={false}
          />
          <View style={styles.mediaScrim} />
        </View>
        {extra.badge && (
          <View style={[styles.badge, styles.noTouch, { backgroundColor: extra.badge.bg }]}>
            <Icon name={extra.badge.icon} size={15} color={extra.badge.fg} />
            <Text style={[T.labelSm, { color: extra.badge.fg }]}>{extra.badge.label}</Text>
          </View>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          onPress={() => setSaved((s) => !s)}
          style={({ hovered: h }) => [styles.save, (saved || h) && { backgroundColor: W.primaryContainer }]}>
          {({ hovered: h }) => (
            <>
              <Icon name={saved ? 'check' : 'add'} size={16} color={saved || h ? W.onPrimaryContainer : W.onSurface} />
              <Text style={[T.labelMd, { color: saved || h ? W.onPrimaryContainer : W.onSurface }]}>
                {saved ? 'Saved' : 'Save'}
              </Text>
            </>
          )}
        </Pressable>
      </View>

      <View style={[{ flex: 1, justifyContent: 'space-between' }, styles.passThrough]}>
        <View style={[{ padding: featured ? 32 : 24, gap: 10 }, styles.noTouch]}>
          <View style={styles.kickerRow}>
            <Text style={[T.labelSm, { color: extra.kickerColor, letterSpacing: 0.9 }]}>{extra.kicker.toUpperCase()}</Text>
            <Text style={[T.labelSm, styles.distance]}>{r.distance}</Text>
          </View>
          <Text style={[featured ? T.headlineLg : T.headlineMd, { color: hovered ? W.primary : W.onSurface }]}>{r.name}</Text>
          <Text style={[T.bodyMd, { color: W.onSurfaceVariant }]}>
            <Text style={[T.labelMd, { color: W.onSurface }]}>{r.cuisine}</Text> •{' '}
            <Text style={[T.labelMd, { color: W.secondary }]}>{r.price}</Text> • {extra.tagline}
          </Text>
          {featured && extra.blurb && (
            <Text style={[T.bodyMd, { color: W.onSurfaceVariant, marginTop: 4 }]} numberOfLines={2}>
              {extra.blurb}
            </Text>
          )}
        </View>
        <View style={[styles.cardFoot, styles.passThrough]}>
          <View style={[styles.votes, styles.passThrough]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: vote === 'up' }}
              onPress={() => setVote((v) => (v === 'up' ? null : 'up'))}
              style={({ hovered: h }) => [styles.vote, (vote === 'up' || h) && { backgroundColor: W.secondaryContainer }]}>
              <Icon name="thumb_up" size={18} color={vote === 'up' ? W.onSecondaryContainer : W.onSurface} />
              <Text style={[T.labelMd, { color: W.onSurface }]}>{r.upvotes + (vote === 'up' ? 1 : 0)}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: vote === 'down' }}
              onPress={() => setVote((v) => (v === 'down' ? null : 'down'))}
              style={({ hovered: h }) => [styles.vote, (vote === 'down' || h) && { backgroundColor: W.errorContainer }]}>
              <Icon name="thumb_down" size={18} color={W.onSurfaceVariant} />
              <Text style={[T.labelMd, { color: W.onSurfaceVariant }]}>{r.downvotes + (vote === 'down' ? 1 : 0)}</Text>
            </Pressable>
          </View>
          <View style={[styles.positive, styles.noTouch]}>
            {featured && <Icon name="trending_up" size={16} color={W.secondary} />}
            <Text style={[T.labelSm, { color: W.secondary }]}>{extra.positive}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function RadarCard({ width }: { width: number }) {
  return (
    <View style={[styles.radar, { width }]}>
      <View style={{ gap: 8 }}>
        <View style={styles.kickerRow}>
          <Text style={[T.labelSm, { color: W.primary, letterSpacing: 0.9 }]}>NEARBY RADAR</Text>
          <Icon name="explore" size={20} color={W.primary} />
        </View>
        <Text style={[T.headlineMd, { color: W.onSurface }]}>Downtown Food District</Text>
        <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>4 top-rated spots within 1.5 miles of your current location.</Text>
      </View>
      <Image source={wImages.radarMap} style={styles.radarMap} contentFit="cover" accessible={false} />
      <View style={styles.kickerRow}>
        <View style={styles.rush}>
          <View style={[styles.liveDot, { backgroundColor: W.primaryContainer, width: 10, height: 10 }]} />
          <Text style={[T.labelMd, { color: W.onSurface }]}>Peak dinner rush</Text>
        </View>
        <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>~15m wait</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: R.xl, backgroundColor: W.lowest, overflow: 'hidden', gap: 24, boxShadow: shadowSm },
  blob: { position: 'absolute', borderRadius: 999 },
  heroTop: { justifyContent: 'space-between', gap: 16 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  livePill: {
    color: W.onSecondaryContainer,
    backgroundColor: W.secondaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
    letterSpacing: 0.9,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: W.secondary },
  searchRow: { gap: 16 },
  bigSearch: {
    flex: 1,
    minHeight: 56,
    borderRadius: R.pill,
    backgroundColor: W.low,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  bigSearchInput: { flex: 1, height: 56, color: W.onSurface, outlineStyle: 'none' } as object,
  filters: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  filter: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: R.pill,
    backgroundColor: W.low,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterActive: { backgroundColor: W.primaryContainer, boxShadow: shadowSm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  card: { backgroundColor: W.lowest, borderRadius: R.xl, overflow: 'hidden', boxShadow: shadowSm },
  noTouch: { pointerEvents: 'none' },
  passThrough: { pointerEvents: 'box-none' },
  media: { overflow: 'hidden' },
  mediaScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(24,28,32,0.45) 0%, rgba(24,28,32,0) 50%)',
  },
  badge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: R.pill,
    boxShadow: shadowMd,
  },
  save: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: R.pill,
    backgroundColor: 'rgba(247,249,255,0.9)',
    boxShadow: shadowSm,
  },
  kickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  distance: {
    color: W.onSurfaceVariant,
    backgroundColor: W.low,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(241,244,249,0.6)',
  },
  votes: { flexDirection: 'row', gap: 8 },
  vote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: R.pill,
    backgroundColor: W.lowest,
    boxShadow: shadowSm,
  },
  positive: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  radar: { backgroundColor: W.low, borderRadius: R.xl, padding: 24, gap: 20, justifyContent: 'space-between', boxShadow: shadowSm },
  radarMap: { width: '100%', height: 176, borderRadius: R.lg },
  rush: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 64, backgroundColor: W.low, borderRadius: R.xl },
});
