// 10. Restaurant Detail — Design B
// Like Design A, the menu/hours/post content comes from the Rosita's design; the header,
// photo and stats change per restaurant.
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { restaurants, rositasMenu } from '@/data/mock';
import { bDishImages, bDishLove, bFeed, bImages } from '@/data/mock-b';

import { B, T, shadowSm } from './theme';
import { Card, goBack, SectionLabel } from './ui';

const HOURS = [
  { days: 'Mon–Fri', hours: '11:00 AM – 10:00 PM' },
  { days: 'Saturday', hours: '10:00 AM – 11:00 PM' },
  { days: 'Sunday', hours: '12:00 PM – 9:00 PM' },
];

export default function RestaurantDetailB() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const r = restaurants.find((x) => x.id === id) ?? restaurants[0];
  const hero = r.id === 'rositas-taqueria' ? bImages.detailHero : bFeed[r.id].image;
  const [following, setFollowing] = useState(false);
  const [votes, setVotes] = useState<Record<number, 'up' | 'down' | undefined>>({});

  const toggleVote = (i: number, dir: 'up' | 'down') =>
    setVotes((prev) => ({ ...prev, [i]: prev[i] === dir ? undefined : dir }));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <View style={[styles.hero, { height: 288 + insets.top }]}>
        <Image source={hero} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessible={false} />
        <View style={styles.heroScrim} />
        <View style={[styles.heroTop, { top: insets.top + 16 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => goBack('/home')} style={styles.circleBtn}>
            <Icon name="arrow_back_ios_new" size={20} color={B.white} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setFollowing((f) => !f)}
            style={[styles.follow, following && styles.following]}>
            <Icon name={following ? 'check' : 'add'} size={18} color={following ? B.secondary : B.white} />
            <Text style={[T.subheadline, { color: following ? B.onSurface : B.white, fontWeight: '600' }]}>
              {following ? 'Following' : 'Follow'}
            </Text>
          </Pressable>
        </View>
        <View style={styles.heroBottom}>
          {r.badge && (
            <View style={styles.firePill}>
              <Text style={{ fontSize: 15 }}>{r.badge.emoji}</Text>
              <Text style={[T.caption1, { color: B.accent, fontWeight: '700', letterSpacing: 0.5 }]}>
                {r.badge.label.toUpperCase()}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>•</Text>
              <Text style={[T.caption1, { color: 'rgba(255,255,255,0.9)' }]}>Top 5% This Week</Text>
            </View>
          )}
          <View style={styles.cameraDot}>
            <Icon name="photo_camera" size={18} color={B.white} />
          </View>
        </View>
      </View>

      <View style={styles.identity}>
        <View style={styles.identityRow}>
          <View style={{ flex: 1 }}>
            <Text style={[T.title1, { color: B.onSurface }]}>{r.name}</Text>
            <Text style={[T.subheadline, { color: B.onSurfaceVariant, marginTop: 2 }]}>
              {r.cuisineEmoji} {r.cuisine} • {r.area} •{' '}
              <Text style={{ color: B.secondary, fontWeight: '600' }}>Open until 10pm</Text>
            </Text>
          </View>
          <Image source={bImages.detailLogo} style={styles.logo} contentFit="cover" accessible={false} />
        </View>
        <View style={styles.metrics}>
          <Metric emoji="👍" value={String(r.upvotes)} label="Upvotes" />
          <Metric emoji="👥" value={r.followers} label="Followers" />
          <Metric emoji="📍" value={r.distance} label="Distance" />
        </View>
      </View>

      <View style={styles.section}>
        <SectionLabel right={<Text style={[T.footnote, { color: B.primaryContainer, fontWeight: '600' }]}>Ranked by local votes</Text>}>
          Menu & Dish Ratings
        </SectionLabel>
        <Card style={{ borderRadius: 16, overflow: 'hidden' }}>
          {rositasMenu.map((dish, i) => {
            const v = votes[i];
            return (
              <View key={dish.name} style={[styles.dish, i % 2 === 1 && { backgroundColor: 'rgba(244,243,248,0.4)' }]}>
                <View style={styles.dishThumb}>
                  <Image source={bDishImages[i]} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
                  <Text style={styles.rank}>#{i + 1}</Text>
                </View>
                <View style={styles.dishBody}>
                  <View style={styles.dishTop}>
                    <Text style={[T.headline, { color: B.onSurface, flex: 1 }]} numberOfLines={1}>
                      {dish.name}
                      {dish.star ? ' 🌟' : ''}
                    </Text>
                    <Text style={[T.headline, { color: B.onSurface }]}>{dish.price}</Text>
                  </View>
                  <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
                    {dish.description}
                  </Text>
                  <View style={styles.dishVotes}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => toggleVote(i, 'up')}
                      style={[
                        styles.voteChip,
                        { backgroundColor: v === 'up' ? B.secondary : i === 0 ? 'rgba(0,110,40,0.1)' : B.container },
                      ]}>
                      <Text style={{ fontSize: 11 }}>👍</Text>
                      <Text style={[T.caption1, { fontWeight: '600', color: v === 'up' ? B.white : i === 0 ? B.secondary : B.onSurface }]}>
                        {dish.up + (v === 'up' ? 1 : 0)}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => toggleVote(i, 'down')}
                      style={[styles.voteChip, { backgroundColor: v === 'down' ? B.error : B.container }]}>
                      <Text style={{ fontSize: 11 }}>👎</Text>
                      <Text style={[T.caption1, { color: v === 'down' ? B.white : B.onSurfaceVariant }]}>
                        {dish.down + (v === 'down' ? 1 : 0)}
                      </Text>
                    </Pressable>
                    <Text style={[T.caption2, styles.love, i === 0 && { color: B.secondary }]}>{bDishLove[i]}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel right={<View style={styles.liveDot} />}>{`Latest from ${r.name.split(' ')[0]}`}</SectionLabel>
        <Card style={styles.post}>
          <View style={styles.postHead}>
            <View style={styles.postAuthor}>
              <View style={styles.postAvatar}>
                <Text style={{ fontSize: 16 }}>{r.cuisineEmoji}</Text>
              </View>
              <View>
                <View style={styles.postNameRow}>
                  <Text style={[T.headline, { color: B.onSurface }]}>{r.name}</Text>
                  <Icon name="verified" size={15} color={B.primaryContainer} />
                </View>
                <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>2 hours ago</Text>
              </View>
            </View>
          </View>
          <Text style={[T.caption2, styles.chefTag]}>CHEF SPECIAL</Text>
          <Text style={[T.body, { color: B.onSurface, lineHeight: 26 }]}>
            🔥 <Text style={{ fontWeight: '600' }}>Happy Friday!</Text> Today&apos;s special: Birria Tacos with consommé
            for dipping. Only 40 portions — first come, first served!
          </Text>
          <View style={styles.postFoot}>
            <View style={styles.postStats}>
              <View style={styles.postStat}>
                <Icon name="favorite" size={18} color={B.onSurfaceVariant} />
                <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>24</Text>
              </View>
              <View style={styles.postStat}>
                <Icon name="chat_bubble" size={18} color={B.onSurfaceVariant} />
                <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>9</Text>
              </View>
            </View>
            <View style={styles.postStat}>
              <Text style={[T.footnote, { color: B.primaryContainer, fontWeight: '600' }]}>Claim Portion</Text>
              <Icon name="chevron_right" size={16} color={B.primaryContainer} />
            </View>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel>Hours & Location</SectionLabel>
        <Card style={{ borderRadius: 16, padding: 12, gap: 8 }}>
          {HOURS.map((h, i) => (
            <View key={h.days} style={styles.hoursRow}>
              <View style={styles.hoursDay}>
                {i === 0 ? <Icon name="schedule" size={18} color={B.secondary} /> : <View style={{ width: 18 }} />}
                <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>{h.days}</Text>
              </View>
              <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{h.hours}</Text>
            </View>
          ))}
          <View style={styles.address}>
            <View style={styles.hoursDay}>
              <Icon name="location_on" size={18} color={B.primaryContainer} />
              <Text style={[T.subheadline, { color: B.onSurface }]}>1428 E 6th St, Austin, TX</Text>
            </View>
            <Text style={[T.footnote, { color: B.primaryContainer, fontWeight: '600' }]}>Directions</Text>
          </View>
        </Card>
      </View>

      <View style={[styles.section, { paddingTop: 24 }]}>
        <View style={styles.claim}>
          <View style={styles.claimIcon}>
            <Icon name="verified_user" size={18} color={B.onSurfaceVariant} />
          </View>
          <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>Business not yet on Chomp</Text>
          <Text style={[T.caption1, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
            Info sourced from Google • Claim this page to manage menu, hours & updates
          </Text>
          <Pressable accessibilityRole="button" style={styles.claimBtn}>
            <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>Claim This Business</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function Metric({ emoji, value, label }: { emoji: string; value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <View style={styles.metricTop}>
        <Text style={{ fontSize: 13 }}>{emoji}</Text>
        <Text style={[T.callout, { color: B.onSurface, fontWeight: '600' }]}>{value}</Text>
      </View>
      <Text style={[T.caption2, styles.metricLabel]}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  hero: { backgroundColor: B.high, overflow: 'hidden' },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.4) 100%)',
  },
  heroTop: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  follow: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: B.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
  },
  following: { backgroundColor: B.container },
  heroBottom: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  firePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  cameraDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, gap: 4 },
  identityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  logo: { width: 48, height: 48, borderRadius: 12, backgroundColor: B.primaryFixed },
  metrics: { flexDirection: 'row', gap: 4, paddingTop: 8 },
  metric: {
    flex: 1,
    backgroundColor: B.lowest,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    boxShadow: shadowSm,
  },
  metricTop: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metricLabel: { color: B.onSurfaceVariant, letterSpacing: 0.8, marginTop: 2 },
  section: { paddingHorizontal: 16, paddingTop: 16 },
  dish: { flexDirection: 'row', gap: 12, padding: 12 },
  dishThumb: { width: 80, height: 80, borderRadius: 12, overflow: 'hidden', backgroundColor: B.container },
  rank: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: B.white,
    fontSize: 10,
    paddingHorizontal: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  dishBody: { flex: 1, justifyContent: 'space-between' },
  dishTop: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  dishVotes: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 6 },
  voteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  love: { marginLeft: 'auto', color: B.onSurfaceVariant },
  liveDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: B.primaryContainer },
  post: { borderRadius: 16, padding: 12, gap: 8 },
  postHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  postAuthor: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: B.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chefTag: {
    alignSelf: 'flex-start',
    color: B.primaryContainer,
    backgroundColor: B.citrusFill,
    fontWeight: '700',
    letterSpacing: 0.8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  postFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  postStats: { flexDirection: 'row', gap: 16 },
  postStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hoursRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  hoursDay: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  address: {
    marginTop: 8,
    backgroundColor: B.low,
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  claim: {
    backgroundColor: 'rgba(233,231,237,0.6)',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  claimIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: B.highest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimBtn: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: B.lowest,
    boxShadow: shadowSm,
  },
});
