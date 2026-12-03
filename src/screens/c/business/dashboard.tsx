// Business Dashboard — Design C: the Design B owner view, with live data. Passes diners save
// for this restaurant and the ratings they leave appear here as they happen.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { StarRow } from '@/components/stars';
import { useDbQuery } from '@/db/client';
import { businessDashboard, type RankedDish, type RecentRating } from '@/db/queries';
import { formatRating, formatWhen } from '@/lib/format';
import { B, T } from '@/screens/b/theme';
import { Card, PrimaryButton, SectionLabel, Separator, TabHeader } from '@/screens/b/ui';

import { AvocadoLogo, DishThumb, goBusinessHome, OpenStatusText, RatingBadge } from '../parts';
import { LivePill, Metric, MetricRow, OwnerOnly, shortName, WaitingPasses } from './parts';

export default function BusinessDashboardC() {
  return <OwnerOnly>{(owner) => <Dashboard restaurantId={owner.restaurant_id} />}</OwnerOnly>;
}

function Dashboard({ restaurantId }: { restaurantId: string }) {
  const insets = useSafeAreaInsets();
  const { data, error } = useDbQuery(`dashboard:${restaurantId}`, () => businessDashboard(restaurantId));

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader title="Business Dashboard" logo={<AvocadoLogo />} onLogoPress={goBusinessHome} logoLabel="Go to Dashboard" right={<LivePill />} />
      {!data ? (
        <View style={styles.center}>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>{error ? error.message : 'Loading your dashboard…'}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          <View style={styles.banner}>
            <Image source={data.restaurant.image} style={[StyleSheet.absoluteFill, { opacity: 0.35 }]} contentFit="cover" accessible={false} />
            <View style={styles.bannerScrim} />
            <View style={styles.bannerTop}>
              <View style={styles.ownerPill}>
                <View style={styles.ownerDot} />
                <Text style={[T.caption2, { color: B.white, letterSpacing: 0.8 }]}>OWNER VIEW</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: restaurantId } })}
                style={styles.publicBtn}>
                <Icon name="visibility" size={16} color={B.primaryContainer} />
                <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>Public page</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.identity}>
            <View style={styles.avatarRow}>
              <View>
                <View style={styles.avatar}>
                  <View style={styles.avatarInner}>
                    <Text style={{ fontSize: 42 }}>{data.restaurant.emoji}</Text>
                  </View>
                </View>
                <View style={styles.avatarBadge}>
                  <Icon name="verified" size={18} color={B.white} />
                </View>
              </View>
              <View style={styles.status}>
                <Text style={[T.caption1, { color: B.onSurfaceVariant }]}>Public Status:</Text>
                <Text style={[T.caption2, styles.liveTag]}>Live & Active</Text>
              </View>
            </View>
            <Text style={[T.title1, { color: B.onSurface }]}>{data.restaurant.name}</Text>
            <Text style={[T.subheadline, { color: B.onSurfaceVariant, fontWeight: '500' }]}>
              {data.restaurant.emoji} {data.restaurant.cuisine} • {data.restaurant.area}
            </Text>
            <View style={{ marginTop: 6 }}>
              <OpenStatusText hours={data.restaurant.hours} />
            </View>
            <PrimaryButton label="Scan a QR pass" icon="qr_code_scanner" onPress={() => router.navigate('/business/scan')} style={{ marginTop: 16 }} />
          </View>

          <View style={styles.pad}>
            <MetricRow>
              <Metric icon="star" color={B.accent} value={formatRating(data.stats.avg_rating)} label="Avg rating" />
              <Metric icon="thumb_up" color={B.secondary} value={data.stats.rating_count.toLocaleString()} label="Ratings" />
              <Metric icon="verified" color={B.tertiary} value={String(data.stats.verified_visits)} label="Verified visits" />
            </MetricRow>
          </View>

          <View style={styles.section}>
            <SectionLabel right={<CountPill n={data.stats.waiting} />}>Waiting to verify</SectionLabel>
            <WaitingPasses
              passes={data.waiting}
              empty={`No passes waiting. When a diner saves a QR pass for ${data.restaurant.name}, it shows up here instantly.`}
            />
          </View>

          <View style={styles.section}>
            <SectionLabel right={<LivePill />}>Recent ratings</SectionLabel>
            {data.recent.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Icon name="star" size={24} color={B.outline} />
                <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
                  Ratings from verified purchases show up here as diners leave them.
                </Text>
              </Card>
            ) : (
              <Card style={{ borderRadius: 16, overflow: 'hidden' }}>
                {data.recent.map((r, i) => (
                  <View key={r.id}>
                    {i > 0 && <Separator />}
                    <RatingRow rating={r} />
                  </View>
                ))}
              </Card>
            )}
          </View>

          {data.top_dishes.length > 0 && (
            <View style={styles.section}>
              <SectionLabel
                right={
                  <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.navigate('/business/menu')}>
                    <Text style={[T.footnote, { color: B.primaryContainer, fontWeight: '600' }]}>Full menu</Text>
                  </Pressable>
                }>
                Top dishes
              </SectionLabel>
              <Card style={{ borderRadius: 16, overflow: 'hidden' }}>
                {data.top_dishes.map((d, i) => (
                  <View key={d.id}>
                    {i > 0 && <Separator inset={76} />}
                    <TopDishRow dish={d} position={i + 1} emoji={data.restaurant.emoji} />
                  </View>
                ))}
              </Card>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function CountPill({ n }: { n: number }) {
  return (
    <View style={[styles.countPill, n > 0 && { backgroundColor: B.primaryContainer }]}>
      <Text style={[T.caption2, { color: n > 0 ? B.white : B.onSurfaceVariant, fontWeight: '700' }]}>{n}</Text>
    </View>
  );
}

function RatingRow({ rating: r }: { rating: RecentRating }) {
  return (
    <View style={styles.ratingRow}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
          {r.dish_name}
        </Text>
        <Text style={[T.footnote, { color: B.onSurfaceVariant }]} numberOfLines={1}>
          {shortName(r.user_name)} · verified purchase · {formatWhen(r.created_at)}
        </Text>
        {r.comment ? (
          <Text style={[T.footnote, { color: B.onSurface, fontStyle: 'italic' }]} numberOfLines={2}>
            “{r.comment}”
          </Text>
        ) : null}
      </View>
      <StarRow value={r.rating} size={14} />
    </View>
  );
}

function TopDishRow({ dish, position, emoji }: { dish: RankedDish; position: number; emoji: string }) {
  return (
    <View style={styles.dishRow}>
      <DishThumb image={dish.image} emoji={emoji} size={52} rank={position} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
          {dish.name}
        </Text>
        <RatingBadge avg={dish.avg_rating} count={dish.rating_count} />
      </View>
      {dish.rating_count > 0 && dish.spots > 1 && (
        <Text style={[T.caption1, { color: dish.rank === 1 ? B.secondary : B.onSurfaceVariant, fontWeight: '700' }]}>
          #{dish.rank} of {dish.spots} in Salem
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  banner: { height: 150, backgroundColor: B.primaryContainer, overflow: 'hidden' },
  bannerScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)',
  },
  bannerTop: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ownerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ownerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: B.secondaryFixed },
  publicBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  identity: { paddingHorizontal: 16, paddingBottom: 16, gap: 2 },
  avatarRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -48, marginBottom: 8 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 16,
    padding: 6,
    backgroundColor: B.lowest,
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
  },
  avatarInner: { flex: 1, borderRadius: 12, backgroundColor: B.citrusFill, alignItems: 'center', justifyContent: 'center' },
  avatarBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingBottom: 4 },
  liveTag: {
    color: B.onSecondaryContainer,
    backgroundColor: B.secondaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  pad: { paddingHorizontal: 16 },
  section: { paddingHorizontal: 16, marginTop: 24 },
  countPill: {
    minWidth: 24,
    height: 22,
    paddingHorizontal: 7,
    borderRadius: 11,
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: { padding: 18, alignItems: 'center', gap: 8, borderRadius: 16 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  dishRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
});
