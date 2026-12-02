// 12. Business Profile — Design B
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { bImages } from '@/data/mock-b';

import { B, T, shadowSm } from './theme';
import { Card, NavBar, PrimaryButton, SectionLabel, Separator } from './ui';

const INFO: { icon: IconName; text: string; link?: boolean; open?: boolean }[] = [
  { icon: 'schedule', text: 'Open today: 11am – 10pm', open: true },
  { icon: 'location_on', text: '423 East Ave, Portland, OR' },
  { icon: 'call', text: '(503) 555-0192' },
  { icon: 'language', text: 'rositastaqueria.com', link: true },
  { icon: 'photo_camera', text: '@rositastacos' },
];

export default function BusinessProfileB() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar title="Business Profile" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <View style={styles.banner}>
          <Image source={bImages.businessBanner} style={[StyleSheet.absoluteFill, { opacity: 0.3 }]} contentFit="cover" accessible={false} />
          <View style={styles.bannerScrim} />
          <View style={styles.bannerTop}>
            <View style={styles.ownerPill}>
              <View style={styles.ownerDot} />
              <Text style={[T.caption2, { color: B.white, letterSpacing: 0.8 }]}>OWNER VIEW</Text>
            </View>
            <Pressable accessibilityRole="button" style={styles.edit}>
              <Icon name="edit" size={16} color={B.primaryContainer} />
              <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>Edit Profile</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.identity}>
          <View style={styles.avatarRow}>
            <View>
              <View style={styles.avatar}>
                <View style={styles.avatarInner}>
                  <Icon name="bakery_dining" size={42} color={B.primaryContainer} />
                </View>
              </View>
              <View style={styles.avatarBadge}>
                <Icon name="verified" size={18} color={B.white} />
              </View>
            </View>
            <View style={styles.status}>
              <Text style={[T.caption1, { color: B.onSurfaceVariant }]}>Public Status:</Text>
              <Text style={[T.caption2, styles.live]}>Live & Active</Text>
            </View>
          </View>
          <Text style={[T.title1, { color: B.onSurface }]}>Rosita&apos;s Taqueria</Text>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, fontWeight: '500' }]}>🌮 Mexican • East Side</Text>
          <Text style={[T.callout, { color: B.onSurface, lineHeight: 24, marginTop: 10 }]}>
            Authentic Mexican street food made fresh daily. Family-owned since 2009. Come hungry, leave happy 🌶️
          </Text>
          <PrimaryButton label="Post a Quick Update" icon="campaign" style={{ marginTop: 16 }} />
        </View>

        <View style={styles.pad}>
          <View style={styles.metrics}>
            <Metric icon="favorite" color={B.primaryContainer} value="847" label="Followers" />
            <Metric icon="thumb_up" color={B.secondary} value="412" label="Upvotes" />
            <Metric icon="visibility" color={B.tertiary} value="2.1k" label="Views" />
          </View>
        </View>

        <View style={[styles.pad, { marginTop: 24 }]}>
          <SectionLabel right={<Text style={[T.caption2, { color: B.primaryContainer }]}>Tap to modify</Text>}>
            Store Details & Contact
          </SectionLabel>
          <Card style={{ borderRadius: 16, overflow: 'hidden' }}>
            {INFO.map((row, i) => (
              <View key={row.text}>
                {i > 0 && <Separator inset={56} />}
                <Pressable accessibilityRole="button" style={styles.infoRow}>
                  <View style={styles.infoLeft}>
                    <View style={styles.infoIcon}>
                      <Icon name={row.icon} size={18} color={B.onSurface} />
                    </View>
                    <Text style={[T.body, { color: row.link ? B.primaryContainer : B.onSurface, fontWeight: '500', flexShrink: 1 }]}>
                      {row.text}
                    </Text>
                    {row.open && (
                      <View style={styles.openPill}>
                        <View style={styles.openDot} />
                        <Text style={[T.caption2, { color: B.onSecondaryContainer }]}>Open</Text>
                      </View>
                    )}
                  </View>
                  <Icon name="chevron_right" size={18} color={B.outline} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>

        <View style={[styles.pad, { marginTop: 24, gap: 12 }]}>
          <SectionLabel right={<Text style={[T.caption2, { color: B.onSurfaceVariant }]}>Auto-syncs to feed</Text>}>
            Recent Posts & Broadcasts
          </SectionLabel>
          <Post time="2 hours ago" body="🔥 Today's special: Birria Tacos with consommé. Only 40 portions!" image upvotes="86" comments="14" note="Active in Nearby Feed" noteColor={B.secondary} />
          <Post
            time="3 days ago"
            body="We're extending our hours on weekends! Now open until 11pm Friday & Saturday 🎉"
            upvotes="124"
            comments="32"
            note="Pinned to Top"
            noteColor={B.onSurfaceVariant}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function Metric({ icon, color, value, label }: { icon: IconName; color: string; value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <View style={styles.metricTop}>
        <Icon name={icon} size={16} color={color} />
        <Text style={[T.title2, { color: B.onSurface }]}>{value}</Text>
      </View>
      <Text style={[T.caption2, { color: B.onSurfaceVariant, letterSpacing: 0.4 }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

function Post(props: {
  time: string;
  body: string;
  image?: boolean;
  upvotes: string;
  comments: string;
  note: string;
  noteColor: string;
}) {
  return (
    <Card style={styles.post}>
      <View style={styles.postHead}>
        <View style={styles.postAuthor}>
          <View style={styles.postAvatar}>
            <Text style={{ fontSize: 16 }}>🌮</Text>
          </View>
          <View>
            <View style={styles.postName}>
              <Text style={[T.headline, { color: B.onSurface }]}>Rosita&apos;s Taqueria</Text>
              <Icon name="verified" size={15} color={B.primaryContainer} />
            </View>
            <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>{props.time}</Text>
          </View>
        </View>
        <Pressable accessibilityLabel="More options" style={styles.more}>
          <Icon name="more_horiz" size={18} color={B.outline} />
        </Pressable>
      </View>
      <Text style={[T.callout, { color: B.onSurface }]}>{props.body}</Text>
      {props.image && (
        <View style={styles.postImage}>
          <Image source={bImages.businessPost} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
          <Text style={[T.caption2, styles.portions]}>⚡ 18 portions remaining</Text>
        </View>
      )}
      <View style={[styles.postFoot, props.image && styles.postFootBorder]}>
        <View style={styles.postStats}>
          <View style={styles.postStat}>
            <Icon name="thumb_up" size={16} color={B.primaryContainer} />
            <Text style={[T.footnote, { color: B.onSurfaceVariant, fontWeight: '500' }]}>{props.upvotes} upvotes</Text>
          </View>
          <View style={styles.postStat}>
            <Icon name="chat_bubble" size={16} color={B.onSurfaceVariant} />
            <Text style={[T.footnote, { color: B.onSurfaceVariant, fontWeight: '500' }]}>{props.comments} comments</Text>
          </View>
        </View>
        <Text style={[T.caption2, { color: props.noteColor }]}>{props.note}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  banner: { height: 176, backgroundColor: B.primaryContainer, overflow: 'hidden' },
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
  edit: {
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
  live: {
    color: B.onSecondaryContainer,
    backgroundColor: B.secondaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  pad: { paddingHorizontal: 16 },
  metrics: { flexDirection: 'row', gap: 8, padding: 6, borderRadius: 16, backgroundColor: B.high },
  metric: {
    flex: 1,
    backgroundColor: B.lowest,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    boxShadow: shadowSm,
  },
  metricTop: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  infoRow: {
    minHeight: 50,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: B.secondaryContainer,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  openDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: B.secondary },
  post: { borderRadius: 16, padding: 16, gap: 12 },
  postHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  postAuthor: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postName: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  more: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  postImage: { height: 176, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end', padding: 8 },
  portions: {
    alignSelf: 'flex-start',
    color: B.white,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  postFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  postFootBorder: { borderTopWidth: 1, borderTopColor: B.highest, paddingTop: 8 },
  postStats: { flexDirection: 'row', gap: 16 },
  postStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
