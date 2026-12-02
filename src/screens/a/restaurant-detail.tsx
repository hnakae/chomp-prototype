// 10. Restaurant Detail
// Content is from the Stitch design (Rosita's Taqueria); only the name/cuisine
// header varies by id until there's a real data source.
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PostCard } from '@/components/post-card';
import { Colors, Radius } from '@/constants/theme';
import { restaurants, rositasHours, rositasMenu } from '@/data/mock';

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const r = restaurants.find((x) => x.id === id) ?? restaurants[0];
  const [following, setFollowing] = useState(false);
  const followers = Number(r.followers.replace(/\D/g, '')) || 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <View style={[styles.hero, { paddingTop: insets.top + 12, height: 220 + insets.top }]}>
        <Image
          source={r.image}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessible={false}
        />
        <View style={styles.heroScrim} />
        {r.badge && (
          <View style={[styles.statusBadge, { backgroundColor: '#F94816' }]}>
            <Text style={styles.statusText}>
              {r.badge.emoji} {r.badge.label}
            </Text>
          </View>
        )}
        <View style={styles.heroActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
            style={styles.back}>
            <Text style={styles.backArrow}>←</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setFollowing((f) => !f)}
            style={[styles.follow, following && styles.following]}>
            <Text style={[styles.followText, following && { color: Colors.text }]}>
              {following ? 'Following' : '+ Follow'}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.main}>
        <Text style={styles.title}>{r.name}</Text>
        <Text style={styles.subtitle}>
          {r.cuisineEmoji} {r.cuisine} · {r.area} · Open until 10pm
        </Text>

        <View style={styles.stats}>
          <Stat value={`👍 ${r.upvotes}`} label="upvotes" />
          <Stat
            value={`👥 ${following && followers ? followers + 1 : r.followers}`}
            label="followers"
          />
          <Stat value={`📍 ${r.distance.replace(' mi', '')}`} label="mi" />
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Menu & Dish Ratings</Text>
        {rositasMenu.map((dish, i) => (
          <View key={dish.name} style={[styles.dish, i > 0 && styles.divider]}>
            <View style={styles.dishTop}>
              <View style={styles.flex}>
                <Text style={styles.dishName}>
                  {dish.name}
                  {dish.star ? ' 🌟' : ''}
                </Text>
                <Text style={styles.dishDesc}>{dish.description}</Text>
              </View>
              <Text style={styles.dishPrice}>{dish.price}</Text>
            </View>
            <View style={styles.dishVotes}>
              <Text style={styles.votePill}>👍 {dish.up}</Text>
              <Text style={styles.votePill}>👎 {dish.down}</Text>
            </View>
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Hours</Text>
        {rositasHours.map((h, i) => (
          <View key={h.days} style={[styles.hoursRow, i > 0 && styles.divider]}>
            <Text style={styles.hoursDays}>{h.days}</Text>
            <Text style={styles.hoursTime}>{h.hours}</Text>
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 12 }]}>
          Latest from {r.name.split(' ')[0]}
        </Text>
        <PostCard
          author={r.name}
          avatar={r.cuisineEmoji}
          time="2 hours ago"
          body="🔥 Happy Friday! Today's special: Birria Tacos with consommé for dipping. Only 40 portions — first come, first served!"
        />

        <View style={styles.claim}>
          <View style={styles.claimDot} />
          <View style={styles.flex}>
            <Text style={styles.claimTitle}>Business not yet on Chomp</Text>
            <Text style={styles.claimBody}>
              Info sourced from Google · Claim this page to manage it
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  hero: { paddingHorizontal: 16, marginBottom: 16, backgroundColor: '#1F2328', overflow: 'hidden' },
  // Darkens the top of the photo so the badge, back and follow buttons stay visible.
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 55%)',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  statusText: { color: Colors.white, fontSize: 11, fontWeight: '700' },
  heroActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  back: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(82,82,82,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  follow: {
    backgroundColor: '#F97316',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  following: { backgroundColor: Colors.border },
  followText: { color: Colors.white, fontSize: 12, fontWeight: '600' },
  main: { paddingHorizontal: 16 },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  stat: {
    backgroundColor: Colors.divider,
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 72,
  },
  statValue: { fontSize: 12, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: 11, fontWeight: '600', color: '#374151' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  dish: { paddingVertical: 14 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.divider },
  dishTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  flex: { flex: 1 },
  dishName: { fontSize: 13, fontWeight: '700', color: Colors.text },
  dishDesc: { fontSize: 11, color: Colors.textSubtle, marginTop: 2 },
  dishPrice: { fontSize: 13, fontWeight: '700', color: '#F97316' },
  dishVotes: { flexDirection: 'row', justifyContent: 'flex-end', gap: 6, marginTop: 8 },
  votePill: {
    backgroundColor: Colors.divider,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textBody,
    overflow: 'hidden',
  },
  hoursRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  hoursDays: { fontSize: 12, color: Colors.textMuted },
  hoursTime: { fontSize: 12, fontWeight: '600', color: Colors.text },
  claim: {
    marginTop: 16,
    backgroundColor: Colors.divider,
    borderRadius: Radius.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  claimDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#1D72E8' },
  claimTitle: { fontSize: 12, fontWeight: '700', color: Colors.text },
  claimBody: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
});
