// 11. User Profile — Design B
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { bCheckIns, bImages } from '@/data/mock-b';

import { B, T, shadowSm } from './theme';
import { Card, SectionLabel, Separator, TabHeader } from './ui';

const LISTS = [
  { emoji: '🌮', title: 'Best Tacos in Town', spots: '8 spots', isPublic: true, saves: '23 saves' },
  { emoji: '🍷', title: 'Date Night 🕯', spots: '5 spots', isPublic: true, saves: '41 saves' },
  { emoji: '🔖', title: 'Want to Try', spots: '14 spots', isPublic: false },
  { emoji: '💎', title: 'Hidden Gems 💎', spots: '6 spots', isPublic: true, saves: '89 saves' },
];

export default function ProfileB() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader title="Diner Profile" />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={styles.hero}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatarRing}>
              <Image source={bImages.avatar} style={styles.avatar} contentFit="cover" accessible={false} />
            </View>
            <View style={styles.verified}>
              <Icon name="verified" size={16} color={B.white} />
            </View>
          </View>
          <Text style={[T.title2, { color: B.onSurface }]}>Alex Rivera</Text>
          <View style={styles.handleRow}>
            <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>@alexeats •</Text>
            <Icon name="location_on" size={15} color={B.primaryContainer} />
            <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>Portland, OR</Text>
          </View>

          <Card style={styles.stats}>
            <Stat value="47" label="Check-ins" />
            <Stat value="12" label="Lists" accent />
            <Stat value="134" label="Followers" />
          </Card>

          <View style={styles.actions}>
            <Pressable accessibilityRole="button" style={styles.edit}>
              <Icon name="edit_note" size={18} color={B.primaryContainer} />
              <Text style={[T.headline, { color: B.primaryContainer }]}>Edit Profile</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Share profile" style={styles.share}>
              <Icon name="ios_share" size={20} color={B.onSurface} />
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel
            right={
              <Pressable accessibilityRole="button" style={styles.newList}>
                <Icon name="add_circle" size={18} color={B.primaryContainer} />
                <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>New List</Text>
              </Pressable>
            }>
            My Food Lists
          </SectionLabel>
          <Pressable accessibilityRole="button" style={styles.create}>
            <View style={styles.createIcon}>
              <Icon name="add" size={20} color={B.primaryContainer} />
            </View>
            <Text style={[T.headline, { color: B.primaryContainer }]}>+ Create a New Food List</Text>
          </Pressable>
          <Card style={{ overflow: 'hidden', marginTop: 8 }}>
            {LISTS.map((list, i) => (
              <View key={list.title}>
                {i > 0 && <Separator />}
                <Pressable accessibilityRole="button" style={styles.listRow}>
                  <View style={styles.listEmoji}>
                    <Text style={{ fontSize: 24 }}>{list.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[T.headline, { color: B.onSurface }]} numberOfLines={1}>
                      {list.title}
                    </Text>
                    <View style={styles.listMeta}>
                      <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>{list.spots} •</Text>
                      {list.isPublic ? (
                        <>
                          <Text style={[T.footnote, { color: B.secondary, fontWeight: '500' }]}>Public</Text>
                          <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>•</Text>
                          <Icon name="bookmark" size={13} color={B.primaryContainer} />
                          <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>{list.saves}</Text>
                        </>
                      ) : (
                        <>
                          <Icon name="lock" size={13} color={B.onSurfaceVariant} />
                          <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>Private</Text>
                        </>
                      )}
                    </View>
                  </View>
                  <Icon name="chevron_right" size={20} color={B.outlineVariant} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>

        <View style={[styles.section, { paddingHorizontal: 0, paddingTop: 24 }]}>
          <View style={{ paddingHorizontal: 16 }}>
            <SectionLabel right={<Text style={[T.footnote, { color: B.primaryContainer, fontWeight: '500' }]}>See all (47)</Text>}>
              Recent Check-ins
            </SectionLabel>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
            {bCheckIns.map((c) => (
              <Card key={c.name} style={styles.checkIn}>
                <View style={styles.checkInImage}>
                  <Image source={c.image} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
                  <View style={styles.rating}>
                    <Icon name="star" size={12} color={B.accent} />
                    <Text style={[T.caption2, { color: B.onSurface, fontWeight: '700' }]}>{c.rating}</Text>
                  </View>
                </View>
                <Text style={[T.headline, { color: B.onSurface, fontSize: 14, marginTop: 8 }]} numberOfLines={1}>
                  {c.name}
                </Text>
                <Text style={[T.caption1, { color: B.onSurfaceVariant }]} numberOfLines={1}>
                  {c.sub}
                </Text>
                <Text style={[T.caption2, { color: B.outline, marginTop: 4 }]}>{c.when}</Text>
              </Card>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.tier}>
            <View style={styles.tierLeft}>
              <View style={styles.tierIcon}>
                <Icon name="military_tech" size={24} color={B.white} />
              </View>
              <View>
                <Text style={[T.headline, { color: B.white }]}>Taste Architect Tier</Text>
                <Text style={[T.caption1, { color: 'rgba(255,255,255,0.9)' }]}>Top 3% taste curator in Portland</Text>
              </View>
            </View>
            <Icon name="chevron_right" size={22} color="rgba(255,255,255,0.7)" />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ value, label, accent }: { value: string; label: string; accent?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[T.headline, { color: accent ? B.primaryContainer : B.onSurface }]}>{value}</Text>
      <Text style={[T.caption2, { color: B.onSurfaceVariant, marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  hero: {
    paddingTop: 16,
    paddingBottom: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundImage: 'linear-gradient(180deg, rgba(255,96,0,0.12) 0%, #F4F3F8 50%, #FAF9FE 100%)',
  },
  avatarWrap: { marginBottom: 8 },
  avatarRing: { width: 96, height: 96, borderRadius: 48, padding: 4, backgroundColor: B.surface, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' },
  avatar: { flex: 1, borderRadius: 44 },
  verified: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  stats: { width: '100%', marginTop: 16, flexDirection: 'row', paddingVertical: 12 },
  stat: { flex: 1, alignItems: 'center' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12, width: '100%' },
  edit: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: B.citrusFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  share: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: B.high,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { paddingHorizontal: 16, paddingTop: 16 },
  newList: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  create: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: B.low,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: shadowSm,
  },
  createIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  listEmoji: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, flexWrap: 'wrap' },
  shelf: { paddingHorizontal: 16, gap: 12, paddingTop: 4, paddingBottom: 8 },
  checkIn: { width: 144, padding: 8 },
  checkInImage: { width: '100%', aspectRatio: 1, borderRadius: 8, overflow: 'hidden', backgroundColor: B.container },
  rating: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  tier: {
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundImage: 'linear-gradient(90deg, #FF6000 0%, #FF6B00 100%)',
    backgroundColor: B.primaryContainer,
  },
  tierLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tierIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(250,249,254,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
