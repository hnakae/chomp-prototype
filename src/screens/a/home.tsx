// 9. Home Feed
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Radius } from '@/constants/theme';
import { restaurants, type Restaurant } from '@/data/mock';

const FILTERS = [
  { key: 'near', label: 'Near You', emoji: '📍' },
  { key: 'trending', label: 'Trending', emoji: '🔥' },
  { key: 'gems', label: 'Hidden Gems', emoji: '💎' },
] as const;

const CARD_HEIGHT = 520;

export default function HomeFeedScreen() {
  const [filter, setFilter] = useState<string>('near');

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brand}>
            <Text style={styles.brandEmoji}>🥑</Text>
            <Text style={styles.brandText}>chomp</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Notifications" hitSlop={8}>
              <Text style={styles.headerIcon}>🔔</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="User profile"
              hitSlop={8}
              onPress={() => router.navigate('/profile')}>
              <Text style={styles.headerIcon}>👤</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.search}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search restaurants, dishes, cuisines..."
            placeholderTextColor={Colors.textSubtle}
            returnKeyType="search"
          />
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
                style={[styles.filter, active && styles.filterActive]}>
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {f.emoji} {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={restaurants}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <RestaurantCard restaurant={item} />}
        getItemLayout={(_, index) => ({ length: CARD_HEIGHT, offset: CARD_HEIGHT * index, index })}
      />
    </SafeAreaView>
  );
}

function RestaurantCard({ restaurant: r }: { restaurant: Restaurant }) {
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [saved, setSaved] = useState(false);

  // The open-restaurant target is a sibling layer rather than a wrapper: the vote/save
  // buttons can't be nested inside it (nested <button>s are invalid HTML on web).
  return (
    <View style={styles.card}>
      <Image
        source={r.image}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={200}
        accessible={false}
      />
      <View style={styles.scrim} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${r.name}`}
        onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: r.id } })}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.noTouch}>
        {r.badge && (
          <View style={[styles.statusBadge, { backgroundColor: r.badge.color }]}>
            <Text style={styles.statusText}>
              {r.badge.emoji} {r.badge.label}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.cardBottom, styles.passThrough]}>
        <View style={[styles.metaRow, styles.noTouch]}>
          <View style={styles.metaPill}>
            <Text style={styles.metaText}>
              {r.cuisineEmoji} {r.cuisine}
            </Text>
          </View>
          <View style={styles.metaPill}>
            <Text style={[styles.metaText, { color: '#E5E7EB' }]}>
              {r.price} · {r.distance}
            </Text>
          </View>
        </View>

        <View style={styles.noTouch}>
          <Text style={styles.name}>{r.name}</Text>
          <Text style={styles.location}>
            📍 {r.area} · {r.followers} followers
          </Text>
        </View>

        <View style={[styles.actionsRow, styles.passThrough]}>
          <View style={[styles.votes, styles.passThrough]}>
            <GlassButton
              active={vote === 'up'}
              label={`👍 ${r.upvotes + (vote === 'up' ? 1 : 0)}`}
              onPress={() => setVote((v) => (v === 'up' ? null : 'up'))}
            />
            <GlassButton
              active={vote === 'down'}
              label={`👎 ${r.downvotes + (vote === 'down' ? 1 : 0)}`}
              onPress={() => setVote((v) => (v === 'down' ? null : 'down'))}
            />
          </View>
          <GlassButton
            active={saved}
            activeColor={Colors.orange}
            label={saved ? '✓ Saved' : '+ Save'}
            onPress={() => setSaved((s) => !s)}
          />
        </View>
      </View>
    </View>
  );
}

function GlassButton(props: {
  label: string;
  active: boolean;
  activeColor?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: props.active }}
      onPress={props.onPress}
      style={[
        styles.glass,
        props.active && { backgroundColor: props.activeColor ?? 'rgba(255,255,255,0.35)' },
      ]}>
      <Text style={styles.glassText}>{props.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: 10,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandEmoji: { fontSize: 24 },
  brandText: { fontSize: 22, fontWeight: '700', color: '#F97316', letterSpacing: -0.4 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerIcon: { fontSize: 20 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.danger,
    borderWidth: 2,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: Colors.white, fontSize: 9, fontWeight: '700' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.divider,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
  },
  searchIcon: { fontSize: 13, opacity: 0.6 },
  searchInput: { flex: 1, paddingVertical: 9, paddingHorizontal: 8, fontSize: 14, color: Colors.textBody },
  filters: { flexDirection: 'row', gap: 8 },
  filter: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  filterText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  filterTextActive: { color: Colors.white },
  card: {
    height: CARD_HEIGHT,
    padding: 16,
    justifyContent: 'space-between',
    overflow: 'hidden',
    backgroundColor: '#1F2328',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(31,41,55,0.2)',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  statusText: { color: Colors.white, fontSize: 11, fontWeight: '700' },
  // Keeps the badge and the white text readable over any photo.
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage:
      'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0.85) 100%)',
  },
  noTouch: { pointerEvents: 'none' },
  passThrough: { pointerEvents: 'box-none' },
  cardBottom: { gap: 8 },
  metaRow: { flexDirection: 'row', gap: 6 },
  metaPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  metaText: { color: Colors.white, fontSize: 11, fontWeight: '500' },
  name: { color: Colors.white, fontSize: 24, fontWeight: '700', letterSpacing: -0.4 },
  location: { color: '#D1D5DB', fontSize: 12, marginTop: 2 },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  votes: { flexDirection: 'row', gap: 8 },
  glass: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  glassText: { color: Colors.white, fontSize: 12, fontWeight: '600' },
});
