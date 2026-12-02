// 9. Home Feed — Design B
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { restaurants, type Restaurant } from '@/data/mock';
import { bFeed } from '@/data/mock-b';

import { B, T, shadowSm } from './theme';
import { TabHeader } from './ui';

const FILTERS: { key: string; label: string; icon?: IconName; emoji?: string; color?: string }[] = [
  { key: 'near', label: 'Near You', emoji: '📍' },
  { key: 'trending', label: 'Trending', icon: 'local_fire_department', color: B.accent },
  { key: 'gems', label: 'Hidden Gems', icon: 'diamond', color: B.tertiary },
  { key: 'latenight', label: 'Late Night', icon: 'bedtime', color: B.secondary },
];

export default function HomeB() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('near');

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader title="Home Feed" />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={styles.searchWrap}>
          <View style={styles.search}>
            <Icon name="search" size={20} color={B.outline} />
            <TextInput
              style={[T.subheadline, styles.searchInput]}
              placeholder="Search restaurants, dishes, cuisines..."
              placeholderTextColor={B.outline}
              returnKeyType="search"
            />
            <Pressable accessibilityLabel="Voice search" hitSlop={8}>
              <Icon name="mic" size={19} color={B.outline} />
            </Pressable>
          </View>
        </View>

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
          <View style={styles.sectionTitle}>
            <Text style={[T.headline, { color: B.onSurface }]}>Happening Around You</Text>
            <Text style={[T.caption2, styles.livePill]}>Live Pulse</Text>
          </View>
          <Text style={[T.footnote, { color: B.outline }]}>Austin, TX</Text>
        </View>

        <View style={styles.stream}>
          {restaurants.map((r) => (
            <FeedCard key={r.id} restaurant={r} />
          ))}
        </View>

        <View style={styles.endCap}>
          <View style={styles.endIcon}>
            <Icon name="restaurant_menu" size={24} color={B.primaryContainer} />
          </View>
          <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>You&apos;re completely up to date!</Text>
          <Text style={[T.footnote, styles.endBody]}>
            Chomp curates fresh discoveries every hour based on local foodie votes.
          </Text>
          <Pressable accessibilityRole="button" style={styles.radar}>
            <Icon name="near_me" size={18} color={B.primaryContainer} />
            <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>Expand Radar Radius</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function FeedCard({ restaurant: r }: { restaurant: Restaurant }) {
  const extra = bFeed[r.id];
  const [saved, setSaved] = useState(false);
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const open = () => router.push({ pathname: '/restaurant/[id]', params: { id: r.id } });

  return (
    <View style={styles.card}>
      {/* Open-restaurant target sits behind the content so the Save/vote buttons aren't nested inside it. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${r.name}`}
        onPress={open}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.media, styles.passThrough]}>
        <View style={[StyleSheet.absoluteFill, styles.noTouch]}>
          <Image source={extra.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessible={false} />
        </View>
        <View style={[styles.mediaScrim, styles.noTouch]} />
        <View style={[styles.badge, styles.noTouch]}>
          <Icon name={extra.badge.icon} size={16} color={extra.badge.color} />
          <Text style={[T.caption2, styles.badgeText]}>{extra.badge.label.toUpperCase()}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          onPress={() => setSaved((s) => !s)}
          style={[styles.save, saved && { backgroundColor: B.primaryContainer }]}>
          <Icon name={saved ? 'bookmark' : 'bookmark_border'} size={16} color={saved ? B.white : B.onSurface} />
          <Text style={[T.caption2, { color: saved ? B.white : B.onSurface }]}>{saved ? 'Saved' : 'Save'}</Text>
        </Pressable>
        <View style={[styles.baseline, styles.noTouch]}>
          <View style={styles.baselineLeft}>
            <Text style={[T.caption2, styles.cuisine]}>{r.cuisine}</Text>
            <Text style={[T.caption1, styles.meta]}>• {r.price}</Text>
            <Text style={[T.caption1, styles.meta]}>• {r.distance} away</Text>
          </View>
          <View style={styles.match}>
            <Icon name="verified" size={13} color={B.white} />
            <Text style={[T.caption2, { color: B.white, fontWeight: '700' }]}>{extra.match}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.body, styles.passThrough]}>
        <View style={styles.noTouch}>
          <Text style={[T.title3, { color: B.onSurface }]}>{r.name}</Text>
          <Text style={[T.footnote, { color: B.onSurfaceVariant, marginTop: 2 }]} numberOfLines={1}>
            {extra.blurb}
          </Text>
        </View>
        <View style={[styles.signals, styles.passThrough]}>
          <View style={[styles.votes, styles.passThrough]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: vote === 'up' }}
              onPress={() => setVote((v) => (v === 'up' ? null : 'up'))}
              style={[styles.vote, vote === 'up' && { backgroundColor: B.secondaryContainer }]}>
              <Icon name="thumb_up" size={17} color={B.secondary} />
              <Text style={[T.caption1, { color: B.onSurface, fontWeight: '700' }]}>
                {r.upvotes + (vote === 'up' ? 1 : 0)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: vote === 'down' }}
              onPress={() => setVote((v) => (v === 'down' ? null : 'down'))}
              style={[styles.vote, vote === 'down' && { backgroundColor: '#FFDAD6' }]}>
              <Icon name="thumb_down" size={17} color={B.outline} />
              <Text style={[T.caption1, { color: B.onSurfaceVariant }]}>{r.downvotes + (vote === 'down' ? 1 : 0)}</Text>
            </Pressable>
          </View>
          <View style={[styles.proof, styles.noTouch]}>
            <Icon name={extra.proof.icon} size={16} color={extra.proof.color} />
            <Text style={[T.caption2, { color: extra.proof.color }]}>{extra.proof.text}</Text>
          </View>
        </View>
      </View>
    </View>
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
  searchInput: { flex: 1, color: B.onSurface, height: '100%' },
  filters: { paddingHorizontal: 16, paddingVertical: 4, gap: 8 },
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
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  livePill: {
    color: B.primaryContainer,
    backgroundColor: B.citrusFill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  stream: { paddingHorizontal: 16, paddingTop: 4, gap: 16 },
  card: {
    backgroundColor: B.lowest,
    borderRadius: 24,
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
  noTouch: { pointerEvents: 'none' },
  passThrough: { pointerEvents: 'box-none' },
  media: { height: 224, backgroundColor: B.dim, overflow: 'hidden' },
  mediaScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0) 100%)',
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
  save: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  baseline: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  baselineLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cuisine: {
    color: B.white,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  meta: { color: 'rgba(255,255,255,0.9)' },
  match: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: B.secondary,
  },
  body: { padding: 16, gap: 8 },
  signals: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  votes: { flexDirection: 'row', gap: 4 },
  vote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: B.low,
  },
  proof: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  endCap: { paddingHorizontal: 16, paddingTop: 24, alignItems: 'center' },
  endIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  endBody: { color: B.onSurfaceVariant, textAlign: 'center', maxWidth: 320, marginTop: 4 },
  radar: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: B.high,
  },
});
