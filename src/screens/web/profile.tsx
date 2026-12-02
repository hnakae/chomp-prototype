// 11. User Profile — Web
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { wImages } from '@/data/mock-web';

import { WebPage } from './shell';
import { R, T, W, shadowMd, shadowSm, useBreakpoints } from './theme';

type List = { title: string; meta: string; icon: IconName; badge: string; badgeSaved?: boolean; image?: string };

const INITIAL_LISTS: List[] = [
  { title: 'Best Tacos in Town', meta: '8 spots · Updated 2d ago', icon: 'restaurant', badge: 'Public', image: wImages.lists[0] },
  { title: 'Date Night', meta: '5 spots · Updated 5d ago', icon: 'favorite', badge: 'Public', image: wImages.lists[1] },
  { title: 'Want to Try', meta: '14 spots · Updated 1w ago', icon: 'bookmark', badge: 'Saved', badgeSaved: true, image: wImages.lists[2] },
  { title: 'Hidden Gems', meta: '6 spots · Updated 2w ago', icon: 'explore', badge: 'Public', image: wImages.lists[3] },
];

const CHECK_INS = [
  { name: "Rosita's", when: '2h ago', rating: '4.9' },
  { name: 'Yuki Bar', when: 'Yesterday', rating: '4.8' },
  { name: 'Bella Notte', when: '3d ago', rating: '4.7' },
  { name: 'Stack & Smash', when: '1w ago', rating: '4.9' },
];

export default function ProfileWeb() {
  const { md, lg } = useBreakpoints();
  const { width } = useWindowDimensions();
  const [lists, setLists] = useState(INITIAL_LISTS);
  const [drawer, setDrawer] = useState(false);
  const [newList, setNewList] = useState('');

  const contentWidth = Math.min(width, 1280) - (lg ? 96 : 48);
  const leftWidth = lg ? ((contentWidth - 32) * 8) / 12 : contentWidth;
  const cardWidth = md ? (leftWidth - 20) / 2 : leftWidth;

  const createList = () => {
    const title = newList.trim();
    if (!title) return;
    setLists((prev) => [{ title, meta: '0 spots · Just now', icon: 'restaurant', badge: 'New', badgeSaved: true }, ...prev]);
    setNewList('');
    setDrawer(false);
  };

  return (
    <WebPage>
      <View style={[styles.banner, { padding: lg ? 40 : 32 }]}>
        <View style={[styles.blob, { top: -64, right: -64, width: 256, height: 256, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 70%)' }]} />
        <View style={[styles.bannerInner, { flexDirection: lg ? 'row' : 'column', alignItems: lg ? 'center' : 'flex-start' }]}>
          <View style={[styles.identity, { flexDirection: md ? 'row' : 'column', alignItems: md ? 'center' : 'flex-start' }]}>
            <View>
              <Image source={wImages.avatar} style={[styles.avatar, lg && { width: 112, height: 112, borderRadius: 56 }]} contentFit="cover" accessible={false} />
              <View style={styles.verified}>
                <Icon name="verified" size={18} color={W.onSecondaryContainer} />
              </View>
            </View>
            <View style={{ flexShrink: 1 }}>
              <View style={styles.nameRow}>
                <Text style={[T.displayLg, { color: W.white }]}>Alex Rivera</Text>
                <Text style={[T.labelSm, styles.topTaster]}>TOP TASTER</Text>
              </View>
              <View style={styles.handleRow}>
                <Text style={[T.bodyLg, styles.dim]}>@alexeats ·</Text>
                <Icon name="location_on" size={18} color="rgba(255,255,255,0.9)" />
                <Text style={[T.bodyLg, styles.dim]}>Portland, OR</Text>
              </View>
              <Text style={[T.bodyMd, { color: 'rgba(255,255,255,0.85)', marginTop: 8, maxWidth: 576 }]} numberOfLines={2}>
                Chasing crispy birria, late-night izakaya skewers, and neighborhood espresso bars across the Pacific Northwest.
              </Text>
            </View>
          </View>
          <View style={[styles.statsCol, { alignItems: lg ? 'flex-end' : 'flex-start' }]}>
            <View style={styles.stats}>
              {[
                ['47', 'CHECK-INS'],
                ['12', 'LISTS'],
                ['134', 'FOLLOWERS'],
              ].map(([v, l]) => (
                <View key={l} style={styles.stat}>
                  <Text style={[T.headlineLg, { color: W.white }]}>{v}</Text>
                  <Text style={[T.labelSm, { color: 'rgba(255,255,255,0.85)', letterSpacing: 0.9 }]}>{l}</Text>
                </View>
              ))}
            </View>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" style={styles.edit}>
                <Icon name="edit" size={18} color={W.onSurface} />
                <Text style={[T.labelMd, { color: W.onSurface }]}>Edit Profile</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Share profile" style={styles.share}>
                <Icon name="share" size={18} color={W.white} />
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.columns, { flexDirection: lg ? 'row' : 'column' }]}>
        <View style={{ width: leftWidth }}>
          <View style={styles.sectionHead}>
            <View style={styles.sectionTitle}>
              <Text style={[T.headlineLg, { color: W.onSurface }]}>My Food Lists</Text>
              <Text style={[T.labelSm, styles.count]}>{lists.length + 8}</Text>
            </View>
            <Text style={[T.labelMd, styles.sort]}>Recently Updated</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setDrawer((d) => !d)}
            style={({ hovered }) => [styles.createBtn, hovered && { borderColor: W.primary, backgroundColor: W.low }]}>
            <Icon name="add_circle" size={22} color={W.primary} />
            <Text style={[T.labelLg, { color: W.primary }]}>+ Create a New Food List</Text>
          </Pressable>

          {drawer && (
            <View style={styles.drawer}>
              <View style={styles.sectionHead}>
                <Text style={[T.headlineSm, { color: W.onSurface }]}>New Food List</Text>
                <Pressable accessibilityLabel="Close" onPress={() => setDrawer(false)}>
                  <Icon name="close" size={20} color={W.onSurfaceVariant} />
                </Pressable>
              </View>
              <View style={[styles.drawerRow, { flexDirection: md ? 'row' : 'column' }]}>
                <TextInput
                  style={[T.bodyMd, styles.drawerInput]}
                  placeholder="e.g., Late Night Ramen, Sunday Brunch..."
                  placeholderTextColor={W.onSurfaceVariant}
                  value={newList}
                  onChangeText={setNewList}
                  onSubmitEditing={createList}
                  autoFocus
                />
                <Pressable accessibilityRole="button" onPress={createList} style={styles.drawerBtn}>
                  <Text style={[T.labelLg, { color: W.white }]}>Create List</Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.listGrid}>
            {lists.map((l) => (
              <Pressable key={l.title} accessibilityRole="button" style={{ width: cardWidth }}>
                {({ hovered }) => (
                  <View style={[styles.listCard, hovered && { boxShadow: shadowMd }]}>
                    <View style={styles.listImage}>
                      {l.image ? (
                        <Image
                          source={l.image}
                          style={[StyleSheet.absoluteFill, hovered && { transform: [{ scale: 1.05 }] }]}
                          contentFit="cover"
                          accessible={false}
                        />
                      ) : (
                        <Icon name="restaurant_menu" size={40} color={W.primary} />
                      )}
                      <Text style={[T.labelSm, styles.listBadge, l.badgeSaved && styles.listBadgeSaved]}>{l.badge}</Text>
                    </View>
                    <View style={styles.listBody}>
                      <View style={{ flexShrink: 1 }}>
                        <Text style={[T.headlineMd, { color: W.onSurface }]} numberOfLines={1}>{l.title}</Text>
                        <View style={styles.listMeta}>
                          <Icon name={l.icon} size={16} color={W.primary} />
                          <Text style={[T.bodyMd, { color: W.onSurfaceVariant }]}>{l.meta}</Text>
                        </View>
                      </View>
                      <View style={[styles.arrow, hovered && { backgroundColor: W.primaryContainer }]}>
                        <Icon name="arrow_forward" size={20} color={hovered ? W.onPrimaryContainer : W.onSurfaceVariant} />
                      </View>
                    </View>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.side, lg && { flex: 1 }]}>
          <View>
            <View style={[styles.sectionHead, { marginBottom: 20 }]}>
              <Text style={[T.headlineLg, { color: W.onSurface }]}>Recent Check-ins</Text>
              <Text style={[T.labelMd, { color: W.primary }]}>View all</Text>
            </View>
            <View style={styles.checkGrid}>
              {CHECK_INS.map((c, i) => (
                <View key={c.name} style={styles.checkCard}>
                  <View style={styles.checkImage}>
                    <Image source={wImages.checkIns[i]} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
                    <View style={styles.rating}>
                      <Icon name="star" size={13} color={W.primary} />
                      <Text style={[T.labelSm, { color: W.onSurface }]}>{c.rating}</Text>
                    </View>
                  </View>
                  <View style={{ padding: 12 }}>
                    <Text style={[T.headlineSm, { color: W.onSurface }]} numberOfLines={1}>{c.name}</Text>
                    <Text style={[T.bodySm, { color: W.onSurfaceVariant, marginTop: 2 }]}>{c.when}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.mapCard}>
            <View style={styles.sectionHead}>
              <View>
                <Text style={[T.headlineSm, { color: W.onSurface }]}>Portland Footprint</Text>
                <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>47 spots explored</Text>
              </View>
              <View style={styles.mapIcon}>
                <Icon name="map" size={18} color={W.onSecondaryContainer} />
              </View>
            </View>
            <Image source={wImages.profileMap} style={styles.map} contentFit="cover" accessible={false} />
          </View>
        </View>
      </View>
    </WebPage>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: R.xl, backgroundColor: W.primaryContainer, overflow: 'hidden', boxShadow: shadowMd },
  blob: { position: 'absolute', borderRadius: 999 },
  bannerInner: { justifyContent: 'space-between', gap: 32 },
  identity: { gap: 24, flexShrink: 1 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: W.lowest },
  verified: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: W.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  topTaster: {
    color: W.white,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
    letterSpacing: 0.9,
  },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dim: { color: 'rgba(255,255,255,0.9)' },
  statsCol: { gap: 16 },
  stats: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  stat: {
    minWidth: 96,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: R.lg,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  actions: { flexDirection: 'row', gap: 8 },
  edit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: R.pill,
    backgroundColor: W.lowest,
  },
  share: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  columns: { gap: 32, marginTop: 40, alignItems: 'flex-start' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 20 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  count: {
    color: W.onSurfaceVariant,
    backgroundColor: W.high,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  sort: {
    color: W.onSurfaceVariant,
    backgroundColor: W.low,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  createBtn: {
    paddingVertical: 16,
    borderRadius: R.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: W.outlineVariant,
    backgroundColor: 'rgba(241,244,249,0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  drawer: { marginTop: 16, padding: 20, borderRadius: R.xl, backgroundColor: W.lowest, boxShadow: shadowSm },
  drawerRow: { gap: 12 },
  drawerInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: R.lg,
    backgroundColor: W.low,
    color: W.onSurface,
    outlineStyle: 'none',
  } as object,
  drawerBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: R.lg, backgroundColor: W.primary, alignItems: 'center' },
  listGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 20 },
  listCard: { borderRadius: R.xl, backgroundColor: W.lowest, overflow: 'hidden', boxShadow: shadowSm },
  listImage: { height: 176, backgroundColor: W.low, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  listBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    color: W.onSurface,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  listBadgeSaved: { color: W.onSecondaryContainer, backgroundColor: W.secondaryContainer },
  listBody: { padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  listMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  arrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: W.low, alignItems: 'center', justifyContent: 'center' },
  side: { gap: 32, width: '100%' },
  checkGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  checkCard: { width: '47%', flexGrow: 1, borderRadius: R.xl, backgroundColor: W.lowest, overflow: 'hidden', boxShadow: shadowSm },
  checkImage: { height: 112, backgroundColor: W.container },
  rating: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: R.pill,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  mapCard: { borderRadius: R.xl, backgroundColor: W.lowest, padding: 20, gap: 16, boxShadow: shadowSm },
  mapIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: W.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  map: { width: '100%', height: 160, borderRadius: R.lg, backgroundColor: W.container },
});
