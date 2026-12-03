// Menu — Design C business tab: every dish ranked by its live rating, with where it stands
// among all the Salem spots serving the same dish.
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDbQuery } from '@/db/client';
import { businessMenu, restaurantDetail, type RankedDish } from '@/db/queries';
import { formatPrice } from '@/lib/format';
import { B, T } from '@/screens/b/theme';
import { Card, Separator, TabHeader } from '@/screens/b/ui';

import { AvocadoLogo, DishThumb, goBusinessHome, RatingBadge } from '../parts';
import { LivePill, OwnerOnly } from './parts';

export default function BusinessMenuC() {
  return <OwnerOnly>{(owner) => <Menu restaurantId={owner.restaurant_id} />}</OwnerOnly>;
}

function Menu({ restaurantId }: { restaurantId: string }) {
  const insets = useSafeAreaInsets();
  const { data, loading } = useDbQuery(`biz-menu:${restaurantId}`, async () => {
    const [dishes, detail] = await Promise.all([businessMenu(restaurantId), restaurantDetail(restaurantId, null)]);
    return { dishes, emoji: detail?.restaurant.emoji ?? '🍽️' };
  });
  const dishes = data?.dishes ?? [];

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader title="Menu" logo={<AvocadoLogo />} onLogoPress={goBusinessHome} logoLabel="Go to Dashboard" right={<LivePill />} />
      <FlatList
        data={dishes}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <Text style={[T.footnote, styles.intro]}>
            {dishes.length} {dishes.length === 1 ? 'dish' : 'dishes'} · ranked by dish rating · updates live as diners rate
          </Text>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <Card style={styles.empty}>
              <Text style={{ fontSize: 30 }}>🍽️</Text>
              <Text style={[T.headline, { color: B.onSurface }]}>No dishes yet</Text>
              <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
                You skipped the menu during sign-up. Dishes you add will be ranked here.
              </Text>
            </Card>
          )
        }
        renderItem={({ item, index }) => (
          <View style={[styles.rowWrap, index === 0 && styles.first, index === dishes.length - 1 && styles.last]}>
            {index > 0 && <Separator inset={84} />}
            <DishRow dish={item} position={index + 1} emoji={data?.emoji ?? '🍽️'} />
          </View>
        )}
      />
    </View>
  );
}

function DishRow({ dish, position, emoji }: { dish: RankedDish; position: number; emoji: string }) {
  const rated = dish.rating_count > 0;
  return (
    <View style={styles.row}>
      <DishThumb image={dish.image} emoji={emoji} size={60} rank={position} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
          {dish.name}
        </Text>
        <View style={styles.meta}>
          <RatingBadge avg={dish.avg_rating} count={dish.rating_count} />
          <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>{formatPrice(dish.price_cents)}</Text>
        </View>
        <View style={styles.meta}>
          {rated && dish.spots > 1 && (
            <Text style={[T.caption1, styles.chip, dish.rank === 1 && styles.chipTop]}>
              {dish.rank === 1 ? '🏆 ' : ''}#{dish.rank} of {dish.spots} in Salem
            </Text>
          )}
          {rated && dish.spots === 1 && <Text style={[T.caption1, styles.chip]}>Only spot in Salem</Text>}
          {dish.new_ratings > 0 && (
            <Text style={[T.caption1, styles.chip, styles.chipNew]}>
              +{dish.new_ratings} via Chomp
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  intro: { color: B.onSurfaceVariant, paddingHorizontal: 4, paddingBottom: 10, fontWeight: '500' },
  rowWrap: { backgroundColor: B.lowest },
  first: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  last: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  chip: {
    color: B.onSurfaceVariant,
    backgroundColor: B.container,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  chipTop: { color: B.secondary, backgroundColor: 'rgba(0,110,40,0.1)' },
  chipNew: { color: B.primaryContainer, backgroundColor: B.citrusFill },
  empty: { padding: 20, alignItems: 'center', gap: 6, borderRadius: 16 },
});
