// 12. Business Profile — Web
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { wImages } from '@/data/mock-web';

import { WebPage } from './shell';
import { R, T, W, shadowMd, shadowSm, useBreakpoints } from './theme';

const INFO: { icon: IconName; label: string; value: string; link?: boolean }[] = [
  { icon: 'schedule', label: 'HOURS', value: 'Tue–Sun · 11:00 AM – 10:00 PM' },
  { icon: 'location_on', label: 'ADDRESS', value: '1428 E Cesar Chavez St, East Side' },
  { icon: 'call', label: 'PHONE', value: '(512) 555-0194' },
  { icon: 'language', label: 'WEBSITE', value: 'rositastaqueria.com', link: true },
  { icon: 'photo_camera', label: 'INSTAGRAM', value: '@rositastaqueria', link: true },
];

type Post = { key: string; meta: string; tag: string; tagGreen?: boolean; title?: string; body: string; image?: boolean; late?: boolean; up: number; views: number };

const INITIAL_POSTS: Post[] = [
  {
    key: 'birria',
    meta: '2 hours ago · Daily Special',
    tag: 'Hot & Fresh',
    title: 'Birria Tacos Special',
    body: ' is officially on the flat top! Slow-braised beef, melted Oaxaca cheese, crispy handmade corn tortillas, and rich consomé for dipping. Available until sold out tonight!',
    image: true,
    up: 64,
    views: 418,
  },
  {
    key: 'hours',
    meta: '3 days ago · Hours Update',
    tag: 'Announcement',
    tagGreen: true,
    title: 'Extended Weekend Hours!',
    body: " Starting this Friday and Saturday, we're keeping the patio open until midnight. Swing by for late-night al pastor, elotes, and horchata.",
    late: true,
    up: 48,
    views: 312,
  },
];

export default function BusinessProfileWeb() {
  const { sm, lg } = useBreakpoints();
  const [composer, setComposer] = useState(false);
  const [draft, setDraft] = useState('');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [upvoted, setUpvoted] = useState<Record<string, boolean>>({});

  const publish = () => {
    const text = draft.trim();
    if (!text) return;
    setPosts((prev) => [{ key: String(Date.now()), meta: 'Just now · Quick Update', tag: 'New', body: text, up: 1, views: 1 }, ...prev]);
    setDraft('');
    setComposer(false);
  };

  return (
    <WebPage>
      <View style={[styles.banner, { height: lg ? 256 : 224 }]}>
        <View style={styles.bannerGradient} />
        <View style={[styles.circle, { left: -20, top: -80, width: 280, height: 280, backgroundColor: 'rgba(255,255,255,0.15)' }]} />
        <View style={[styles.circle, { right: -60, bottom: -140, width: 360, height: 360, backgroundColor: 'rgba(87,32,0,0.15)' }]} />
        <Pressable accessibilityRole="button" style={({ hovered }) => [styles.edit, hovered && { transform: [{ scale: 1.02 }] }]}>
          <Icon name="edit" size={18} color={W.onSurface} />
          <Text style={[T.labelMd, { color: W.onSurface }]}>Edit Profile</Text>
        </Pressable>
      </View>

      <View style={[styles.columns, { flexDirection: lg ? 'row' : 'column', paddingHorizontal: sm ? 16 : 8 }]}>
        <View style={[styles.side, lg && { flex: 4 }]}>
          <View style={[styles.card, styles.idCard]}>
            <View style={styles.idTop}>
              <View style={styles.avatar}>
                <Text style={{ fontSize: 48 }}>🌮</Text>
              </View>
              <View style={styles.verified}>
                <Icon name="verified" size={14} color={W.onSecondaryContainer} />
                <Text style={[T.labelSm, { color: W.onSecondaryContainer }]}>Verified Spot</Text>
              </View>
            </View>
            <View style={{ gap: 4 }}>
              <Text style={[T.headlineLg, { color: W.onSurface }]}>{"Rosita's Taqueria"}</Text>
              <Text style={[T.labelMd, { color: W.primary }]}>Mexican · East Side</Text>
            </View>
            <Text style={[T.bodyMd, { color: W.onSurfaceVariant, lineHeight: 22 }]}>
              Family-owned since 2014. Handmade heirloom corn tortillas, slow-braised birria, and fresh-pressed aguas
              frescas served daily on the East Side.
            </Text>
            <View style={styles.stats}>
              {[
                ['847', 'FOLLOWERS', W.onSurface],
                ['412', 'UPVOTES', W.primary],
                ['2.1k', 'VIEWS', W.onSurface],
              ].map(([v, l, c]) => (
                <View key={l} style={styles.stat}>
                  <Text style={[T.headlineMd, { color: c }]}>{v}</Text>
                  <Text style={[T.labelSm, { color: W.onSurfaceVariant, letterSpacing: 0.9, marginTop: 2 }]}>{l}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.card, { padding: 24, gap: 16 }]}>
            <View style={styles.rowBetween}>
              <Text style={[T.headlineSm, { color: W.onSurface }]}>Business Info</Text>
              <View style={styles.openNow}>
                <View style={styles.dot} />
                <Text style={[T.labelSm, { color: W.secondary }]}>Open Now</Text>
              </View>
            </View>
            {INFO.map((row) => (
              <View key={row.label} style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Icon name={row.icon} size={18} color={W.onSurfaceVariant} />
                </View>
                <View style={{ flexShrink: 1 }}>
                  <Text style={[T.labelSm, { color: W.onSurfaceVariant, letterSpacing: 0.9 }]}>{row.label}</Text>
                  <Text style={[T.bodyMd, { color: row.link ? W.primary : W.onSurface }]} numberOfLines={1}>{row.value}</Text>
                </View>
              </View>
            ))}
            <Image source={wImages.businessMap} style={styles.map} contentFit="cover" accessible={false} />
          </View>
        </View>

        <View style={[styles.main, lg && { flex: 8 }]}>
          <View style={[styles.card, { padding: 24, gap: 12 }]}>
            <View style={[styles.rowBetween, { flexDirection: sm ? 'row' : 'column', alignItems: sm ? 'center' : 'flex-start' }]}>
              <View style={{ gap: 2, flexShrink: 1 }}>
                <Text style={[T.headlineMd, { color: W.onSurface }]}>Share with your followers</Text>
                <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>Announce daily specials, fresh batches, or schedule changes.</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => setComposer((c) => !c)}
                style={({ hovered }) => [styles.postBtn, hovered && { transform: [{ scale: 1.02 }] }]}>
                <Text style={[T.labelLg, { color: W.onPrimaryContainer }]}>📣 Post a Quick Update</Text>
              </Pressable>
            </View>
            {composer && (
              <View style={styles.composer}>
                <TextInput
                  style={[T.bodyMd, styles.composerInput]}
                  multiline
                  placeholder="What's cooking today at Rosita's?"
                  placeholderTextColor={W.onSurfaceVariant}
                  value={draft}
                  onChangeText={setDraft}
                  autoFocus
                />
                <View style={styles.rowBetween}>
                  <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>Visible to 847 followers</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Pressable accessibilityRole="button" onPress={() => { setComposer(false); setDraft(''); }} style={styles.cancel}>
                      <Text style={[T.labelMd, { color: W.onSurfaceVariant }]}>Cancel</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={publish} style={styles.publish}>
                      <Text style={[T.labelMd, { color: W.white }]}>Publish</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            )}
          </View>

          <View style={{ gap: 16 }}>
            <View style={styles.rowBetween}>
              <Text style={[T.headlineMd, { color: W.onSurface }]}>Recent Posts</Text>
              <Text style={[T.labelSm, { color: W.onSurfaceVariant, letterSpacing: 0.9 }]}>{posts.length} UPDATES</Text>
            </View>
            {posts.map((p) => {
              const on = !!upvoted[p.key];
              return (
                <View key={p.key} style={[styles.card, styles.post]}>
                  <View style={styles.rowBetween}>
                    <View style={styles.author}>
                      <View style={styles.authorAvatar}>
                        <Text style={{ fontSize: 20 }}>🌮</Text>
                      </View>
                      <View>
                        <Text style={[T.labelLg, { color: W.onSurface }]}>{"Rosita's Taqueria"}</Text>
                        <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>{p.meta}</Text>
                      </View>
                    </View>
                    <Text style={[T.labelSm, styles.tag, p.tagGreen && styles.tagGreen]}>{p.tag}</Text>
                  </View>
                  <Text style={[T.bodyLg, { color: W.onSurface, lineHeight: 24 }]}>
                    {p.title ? (
                      <>
                        {p.late ? '🌙 ' : '🔥 '}
                        <Text style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}>{p.title}</Text>
                      </>
                    ) : null}
                    {p.body}
                  </Text>
                  {p.image && (
                    <View style={styles.postImage}>
                      <Image source={wImages.businessPost} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
                    </View>
                  )}
                  {p.late && (
                    <View style={styles.lateCard}>
                      <View style={styles.author}>
                        <Icon name="nights_stay" size={24} color={W.primary} />
                        <View>
                          <Text style={[T.labelMd, { color: W.onSurface }]}>Fri & Sat Late Night</Text>
                          <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>Open until 12:00 AM</Text>
                        </View>
                      </View>
                      <Text style={[T.labelSm, { color: W.primary }]}>Patio Open</Text>
                    </View>
                  )}
                  <View style={styles.rowBetween}>
                    <View style={styles.author}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setUpvoted((u) => ({ ...u, [p.key]: !u[p.key] }))}
                        style={[styles.upvote, on && { backgroundColor: W.primaryContainer }]}>
                        <Icon name="arrow_upward" size={18} color={on ? W.onPrimaryContainer : W.onSurfaceVariant} />
                        <Text style={[T.labelMd, { color: on ? W.onPrimaryContainer : W.onSurfaceVariant }]}>{p.up + (on ? 1 : 0)}</Text>
                      </Pressable>
                      <View style={styles.views}>
                        <Icon name="visibility" size={18} color={W.onSurfaceVariant} />
                        <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>{p.views} views</Text>
                      </View>
                    </View>
                    <Pressable accessibilityRole="button" style={styles.views}>
                      <Icon name="share" size={18} color={W.onSurfaceVariant} />
                      <Text style={[T.labelMd, { color: W.onSurfaceVariant }]}>Share</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </WebPage>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: R.xl, overflow: 'hidden', backgroundColor: W.primaryContainer, boxShadow: shadowMd },
  bannerGradient: {
    ...StyleSheet.absoluteFill,
    opacity: 0.9,
    backgroundImage: 'linear-gradient(135deg, #FF6B00 0%, #A04100 55%, #572000 100%)',
  },
  circle: { position: 'absolute', borderRadius: 999 },
  edit: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: R.pill,
    backgroundColor: 'rgba(255,255,255,0.9)',
    boxShadow: shadowSm,
  },
  columns: { gap: 24, alignItems: 'flex-start' },
  side: { gap: 24, width: '100%', marginTop: -56, zIndex: 2 },
  main: { gap: 24, width: '100%', paddingTop: 16 },
  card: { backgroundColor: W.lowest, borderRadius: R.xl, boxShadow: shadowSm },
  idCard: { padding: 24, gap: 12, boxShadow: shadowMd },
  idTop: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginTop: -48,
    backgroundColor: W.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadowMd,
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: R.pill,
    backgroundColor: W.secondaryContainer,
  },
  stats: { flexDirection: 'row', gap: 8, paddingTop: 8 },
  stat: { flex: 1, alignItems: 'center', padding: 12, borderRadius: R.lg, backgroundColor: W.low },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  openNow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: W.secondary },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoIcon: { width: 36, height: 36, borderRadius: R.lg, backgroundColor: W.low, alignItems: 'center', justifyContent: 'center' },
  map: { width: '100%', height: 144, borderRadius: R.lg, backgroundColor: W.container, marginTop: 4 },
  postBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: R.pill,
    backgroundColor: W.primaryContainer,
    boxShadow: shadowMd,
  },
  composer: { backgroundColor: W.low, borderRadius: R.xl, padding: 16, gap: 12, marginTop: 4 },
  composerInput: {
    minHeight: 80,
    backgroundColor: W.lowest,
    borderRadius: R.lg,
    padding: 12,
    color: W.onSurface,
    textAlignVertical: 'top',
    outlineStyle: 'none',
  } as object,
  cancel: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: R.pill, backgroundColor: W.container },
  publish: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: R.pill, backgroundColor: W.primary },
  post: { padding: 24, gap: 12, overflow: 'hidden' },
  author: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: W.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: {
    color: W.onPrimaryFixed,
    backgroundColor: W.primaryFixed,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  tagGreen: { color: W.onSecondaryContainer, backgroundColor: W.secondaryContainer },
  postImage: { height: 256, borderRadius: R.lg, overflow: 'hidden', backgroundColor: W.container },
  lateCard: {
    backgroundColor: W.low,
    borderRadius: R.lg,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  upvote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: R.pill,
    backgroundColor: W.low,
  },
  views: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
