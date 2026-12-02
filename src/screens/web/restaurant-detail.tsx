// 10. Restaurant Detail — Web
// As in the mobile designs, menu/hours/post content comes from the Rosita's design; the
// title, photo and stats change per restaurant.
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { restaurants } from '@/data/mock';
import { wImages } from '@/data/mock-web';

import { WebPage } from './shell';
import { R, T, W, shadowMd, shadowSm, useBreakpoints } from './theme';

const DISHES = [
  { name: 'Al Pastor Tacos', desc: 'Spit-roasted pork, charred pineapple, cilantro, onion on handmade corn tortillas.', price: '$4.50', up: 89, down: 2, tag: '#1 Most Ordered' },
  { name: 'Carnitas Burrito', desc: 'Slow-braised pork shoulder, black beans, rice, guacamole, and salsa verde.', price: '$12.00', up: 61, down: 5 },
  { name: 'Elote Street Corn', desc: 'Fire-roasted sweet corn, cotija cheese, Tajín, lime crema, and cilantro.', price: '$5.00', up: 44, down: 8 },
];

export default function RestaurantDetailWeb() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { md, lg } = useBreakpoints();
  const r = restaurants.find((x) => x.id === id) ?? restaurants[0];
  const hero = r.id === 'rositas-taqueria' ? wImages.detailHero : wImages.feed[r.id];
  const [following, setFollowing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [votes, setVotes] = useState<Record<number, 'up' | 'down' | undefined>>({});
  const followers = Number(r.followers.replace(/\D/g, '')) || 0;

  const toggleVote = (i: number, dir: 'up' | 'down') =>
    setVotes((prev) => ({ ...prev, [i]: prev[i] === dir ? undefined : dir }));

  return (
    <WebPage>
      <View style={[styles.hero, { height: lg ? 400 : 340 }]}>
        <Image source={hero} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessible={false} />
        <View style={styles.heroScrim} />
        <View style={[styles.heroTop, { padding: lg ? 32 : 24 }]}>
          <Pressable
            accessibilityRole="link"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
            style={styles.back}>
            <Icon name="arrow_back" size={18} color={W.onSurface} />
            <Text style={[T.labelMd, { color: W.onSurface }]}>Back</Text>
          </Pressable>
          <View style={styles.heroActions}>
            {r.badge && (
              <View style={styles.fire}>
                <Icon name="local_fire_department" size={16} color={W.onPrimaryContainer} />
                <Text style={[T.labelSm, { color: W.onPrimaryContainer, letterSpacing: 0.9 }]}>{r.badge.label.toUpperCase()}</Text>
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => setFollowing((f) => !f)}
              style={[styles.follow, following && { backgroundColor: W.secondaryContainer }]}>
              <Icon name={following ? 'check' : 'add'} size={18} color={following ? W.onSecondaryContainer : W.white} />
              <Text style={[T.labelLg, { color: following ? W.onSecondaryContainer : W.white }]}>
                {following ? 'Following' : 'Follow'}
              </Text>
            </Pressable>
          </View>
        </View>
        <View style={[styles.heroBottom, { left: lg ? 32 : 24, right: lg ? 32 : 24, bottom: lg ? 32 : 24 }]}>
          <View style={styles.heroMeta}>
            <Text style={[T.labelSm, styles.openNow]}>OPEN NOW</Text>
            <Text style={[T.bodySm, { color: 'rgba(247,249,255,0.9)' }]}>{r.area} • 4.8k+ local check-ins</Text>
          </View>
          {md && (
            <View style={styles.heroMeta}>
              <Icon name="photo_camera" size={18} color="rgba(247,249,255,0.85)" />
              <Text style={[T.labelSm, { color: 'rgba(247,249,255,0.85)' }]}>24 community photos</Text>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.columns, { flexDirection: lg ? 'row' : 'column' }]}>
        <View style={[styles.main, lg && { flex: 2 }]}>
          <View style={[styles.card, { padding: lg ? 32 : 24 }]}>
            <View style={[styles.titleRow, { flexDirection: md ? 'row' : 'column' }]}>
              <View style={{ flexShrink: 1 }}>
                <Text style={[T.labelSm, { color: W.primary, letterSpacing: 1.6, marginBottom: 8 }]}>
                  LOCAL FAVORITE <Text style={{ color: W.onSurfaceVariant }}>• Est. 2018</Text>
                </Text>
                <Text style={[T.displayLg, { color: W.onSurface, marginBottom: 8 }]}>{r.name}</Text>
                <Text style={[T.bodyLg, { color: W.onSurfaceVariant }]}>
                  {r.cuisine} · {r.area} · Open until 10pm
                </Text>
              </View>
              <View style={styles.ring}>
                <View style={styles.ringCircle}>
                  <Text style={[T.labelSm, { color: W.secondary }]}>93%</Text>
                </View>
                <View>
                  <Text style={[T.headlineSm, { color: W.onSurface }]}>93%</Text>
                  <Text style={[T.labelSm, { color: W.onSurfaceVariant }]}>Loved it</Text>
                </View>
              </View>
            </View>
            <View style={styles.stats}>
              <Stat icon="thumb_up" bg={W.primaryFixed} fg={W.onPrimaryFixed} value={String(r.upvotes)} label="upvotes" />
              <Stat
                icon="group"
                bg={W.secondaryContainer}
                fg={W.onSecondaryContainer}
                value={following && followers ? String(followers + 1) : r.followers}
                label="followers"
              />
              <Stat icon="near_me" bg={W.tertiaryFixed} fg={W.onTertiaryFixed} value={r.distance} label="away" />
            </View>
          </View>

          <View style={{ gap: 16 }}>
            <View style={styles.sectionHead}>
              <View>
                <Text style={[T.headlineLg, { color: W.onSurface }]}>Menu & Dish Ratings</Text>
                <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>Community-ranked dishes based on recent visits</Text>
              </View>
              <Text style={[T.labelSm, styles.chip]}>3 Top Dishes</Text>
            </View>
            {DISHES.map((d, i) => {
              const v = votes[i];
              return (
                <View key={d.name} style={[styles.dish, { flexDirection: md ? 'row' : 'column', alignItems: md ? 'center' : 'flex-start' }]}>
                  <View style={styles.dishLeft}>
                    <Image source={wImages.dishes[i]} style={styles.dishImg} contentFit="cover" accessible={false} />
                    <View style={{ flexShrink: 1 }}>
                      {d.tag && <Text style={[T.labelSm, styles.dishTag]}>{d.tag}</Text>}
                      <Text style={[T.headlineSm, { color: W.onSurface }]} numberOfLines={1}>{d.name}</Text>
                      <Text style={[T.bodySm, { color: W.onSurfaceVariant }]} numberOfLines={2}>{d.desc}</Text>
                      <Text style={[T.labelLg, { color: W.primary, marginTop: 8 }]}>{d.price}</Text>
                    </View>
                  </View>
                  <View style={styles.dishVotes}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => toggleVote(i, 'up')}
                      style={[styles.voteBtn, { backgroundColor: v === 'up' ? W.secondaryContainer : 'rgba(195,242,124,0.7)' }]}>
                      <Icon name="thumb_up" size={18} color={W.onSecondaryContainer} />
                      <Text style={[T.labelMd, { color: W.onSecondaryContainer, fontWeight: v === 'up' ? '700' : '600' }]}>
                        {d.up + (v === 'up' ? 1 : 0)}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => toggleVote(i, 'down')}
                      style={[styles.voteBtn, { backgroundColor: v === 'down' ? W.errorContainer : W.low }]}>
                      <Icon name="thumb_down" size={18} color={W.onSurfaceVariant} />
                      <Text style={[T.labelMd, { color: W.onSurfaceVariant }]}>{d.down + (v === 'down' ? 1 : 0)}</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={[styles.side, lg && { flex: 1 }]}>
          <View style={[styles.card, { padding: 24 }]}>
            <View style={styles.sectionHead}>
              <Text style={[T.headlineMd, { color: W.onSurface }]}>Hours</Text>
              <Text style={[T.labelSm, styles.openPill]}>Open until 10pm</Text>
            </View>
            <View style={{ gap: 10, marginTop: 16 }}>
              <HoursRow days="Mon – Thu" hours="11:00 AM – 10:00 PM" />
              <HoursRow days="Fri – Sat (Today)" hours="11:00 AM – 11:00 PM" today />
              <HoursRow days="Sunday" hours="12:00 PM – 9:00 PM" />
            </View>
            <Image source={wImages.detailMap} style={styles.map} contentFit="cover" accessible={false} />
            <View style={styles.address}>
              <Icon name="location_on" size={18} color={W.primary} />
              <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>1422 E Cesar Chavez St, East Side</Text>
            </View>
          </View>

          <View style={[styles.card, { overflow: 'hidden' }]}>
            <View style={{ padding: 24, paddingBottom: 16 }}>
              <View style={styles.sectionHead}>
                <Text style={[T.labelSm, { color: W.primary, letterSpacing: 0.9 }]}>
                  LATEST FROM {r.name.split(' ')[0].toUpperCase()}
                </Text>
                <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>2h ago</Text>
              </View>
              <Text style={[T.headlineSm, { color: W.onSurface, marginTop: 12, marginBottom: 8 }]}>Weekend Birria Tacos Special</Text>
              <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>
                Slow-simmered beef birria, melted Oaxaca cheese, and rich consomé for dipping. Available Friday through
                Sunday while supplies last!
              </Text>
            </View>
            <Image source={wImages.detailPost} style={{ width: '100%', height: 176 }} contentFit="cover" accessible={false} />
            <View style={styles.postFoot}>
              <Pressable accessibilityRole="button" onPress={() => setLiked((l) => !l)} style={styles.like}>
                <Icon name="favorite" size={18} color={liked ? W.primary : W.onSurfaceVariant} />
                <Text style={[T.labelMd, { color: liked ? W.primary : W.onSurfaceVariant }]}>{128 + (liked ? 1 : 0)}</Text>
              </Pressable>
              <Text style={[T.labelSm, { color: W.onSurfaceVariant }]}>Specials • Limited</Text>
            </View>
          </View>

          <View style={styles.claim}>
            <View style={styles.claimIcon}>
              <Icon name="storefront" size={20} color={W.onSurfaceVariant} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[T.labelLg, { color: W.onSurface, marginBottom: 4 }]}>Business not yet on Chomp</Text>
              <Text style={[T.bodySm, { color: W.onSurfaceVariant, marginBottom: 16 }]}>
                Are you the owner of {r.name}? Claim this page to update your menu, post specials, and reply to diners.
              </Text>
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push('/business/sign-in')}
                style={({ hovered }) => [styles.claimBtn, hovered && { backgroundColor: W.primary }]}>
                {({ hovered }) => (
                  <>
                    <Text style={[T.labelMd, { color: hovered ? W.white : W.onSurface }]}>Claim this page</Text>
                    <Icon name="arrow_forward" size={16} color={hovered ? W.white : W.onSurface} />
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </WebPage>
  );
}

function Stat({ icon, bg, fg, value, label }: { icon: IconName; bg: string; fg: string; value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <Icon name={icon} size={20} color={fg} />
      </View>
      <View style={{ flexShrink: 1 }}>
        <Text style={[T.headlineMd, { color: W.onSurface }]}>{value}</Text>
        <Text style={[T.bodySm, { color: W.onSurfaceVariant }]} numberOfLines={1}>{label}</Text>
      </View>
    </View>
  );
}

function HoursRow({ days, hours, today }: { days: string; hours: string; today?: boolean }) {
  return (
    <View style={[styles.hoursRow, today && styles.hoursToday]}>
      <Text style={[today ? T.labelMd : T.bodyMd, { color: today ? W.onSurface : W.onSurfaceVariant }]}>{days}</Text>
      <Text style={[T.labelMd, { color: today ? W.primary : W.onSurface }]}>{hours}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: R.xl, overflow: 'hidden', marginBottom: 32, boxShadow: shadowMd },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(24,28,32,0.85) 0%, rgba(24,28,32,0.3) 50%, rgba(24,28,32,0.4) 100%)',
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: R.pill,
    backgroundColor: 'rgba(247,249,255,0.9)',
  },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fire: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: R.pill,
    backgroundColor: W.primaryContainer,
  },
  follow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: R.pill,
    backgroundColor: W.primary,
    boxShadow: shadowMd,
  },
  heroBottom: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  openNow: {
    color: W.onSecondaryContainer,
    backgroundColor: W.secondaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
    letterSpacing: 0.9,
  },
  columns: { gap: 32, alignItems: 'flex-start' },
  main: { gap: 32, width: '100%', minWidth: 0 },
  side: { gap: 24, width: '100%' },
  card: { backgroundColor: W.lowest, borderRadius: R.xl, boxShadow: shadowSm },
  titleRow: { justifyContent: 'space-between', gap: 24 },
  ring: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: W.low,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: R.lg,
    alignSelf: 'flex-start',
  },
  ringCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    borderColor: W.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 32,
    padding: 16,
    borderRadius: R.xl,
    backgroundColor: 'rgba(241,244,249,0.6)',
  },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  chip: {
    color: W.onSurfaceVariant,
    backgroundColor: W.container,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  dish: {
    backgroundColor: W.lowest,
    borderRadius: R.xl,
    padding: 20,
    justifyContent: 'space-between',
    gap: 20,
    boxShadow: shadowSm,
  },
  dishLeft: { flexDirection: 'row', alignItems: 'center', gap: 16, flexShrink: 1 },
  dishImg: { width: 80, height: 80, borderRadius: R.lg, backgroundColor: W.container },
  dishTag: {
    alignSelf: 'flex-start',
    color: W.onPrimaryFixed,
    backgroundColor: W.primaryFixed,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: R.pill,
    overflow: 'hidden',
    marginBottom: 4,
  },
  dishVotes: { flexDirection: 'row', gap: 8, alignSelf: 'flex-end' },
  voteBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill },
  openPill: {
    color: W.onSecondaryContainer,
    backgroundColor: W.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  hoursRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hoursToday: { backgroundColor: W.low, paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.lg },
  map: { width: '100%', height: 144, borderRadius: R.lg, marginTop: 20 },
  address: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  postFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'rgba(241,244,249,0.5)',
  },
  like: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  claim: { flexDirection: 'row', gap: 12, backgroundColor: W.low, borderRadius: R.xl, padding: 24 },
  claimIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: W.high, alignItems: 'center', justifyContent: 'center' },
  claimBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: R.pill,
    backgroundColor: W.lowest,
    boxShadow: shadowSm,
  },
});
