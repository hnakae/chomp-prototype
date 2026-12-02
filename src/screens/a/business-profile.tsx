// 12. Business Profile
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { PostCard } from '@/components/post-card';
import { Colors, Radius } from '@/constants/theme';
import { businessBannerImage } from '@/data/mock';

const STATS = [
  { value: '847', label: 'Followers' },
  { value: '412', label: 'Upvotes' },
  { value: '2.1k', label: 'Views' },
];

const INFO = [
  { icon: '🕒', text: 'Open today: 11am – 10pm' },
  { icon: '📍', text: '423 East Ave, Portland, OR' },
  { icon: '📞', text: '(503) 555-0192' },
  { icon: '🌐', text: 'rositastaqueria.com' },
  { icon: '📸', text: '@rositastacos' },
];

const POSTS = [
  { time: '2 hours ago', body: "🔥 Today's special: Birria Tacos with consommé. Only 40 portions!" },
  {
    time: '3 days ago',
    body: "We're extending our hours on weekends! Now open until 11pm Friday & Saturday 🎉",
  },
];

export default function BusinessProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
      <View style={[styles.banner, { paddingTop: insets.top + 16, height: 144 + insets.top }]}>
        <Image
          source={businessBannerImage}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessible={false}
        />
        <View style={styles.bannerScrim} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={styles.back}>
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.edit}>
          <Text style={styles.editText}>✏️ Edit Profile</Text>
        </Pressable>
      </View>

      <View style={styles.main}>
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji} accessibilityLabel="Taco">
            🌮
          </Text>
        </View>
        <Text style={styles.name}>{"Rosita's Taqueria"}</Text>
        <Text style={styles.category}>🌮 Mexican · East Side</Text>
        <Text style={styles.bio}>
          Authentic Mexican street food made fresh daily. Family-owned since 2009. Come hungry,
          leave happy 🌶️
        </Text>

        <View style={styles.stats}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 6 }]}>Business Info</Text>
        {INFO.map((row, i) => (
          <View key={row.text} style={[styles.infoRow, i > 0 && styles.divider]}>
            <Text style={styles.infoIcon}>{row.icon}</Text>
            <Text style={styles.infoText}>{row.text}</Text>
          </View>
        ))}

        <Button
          label="📣 Post a Quick Update"
          style={styles.update}
          textStyle={styles.updateText}
        />

        <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 10 }]}>Recent Posts</Text>
        <View style={styles.posts}>
          {POSTS.map((p) => (
            <PostCard key={p.time} author="Rosita's Taqueria" avatar="🌮" time={p.time} body={p.body} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  banner: {
    backgroundColor: Colors.orangePressed,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  // Orange tint keeps the banner on-brand (the design's banner is solid orange).
  bannerScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(180deg, rgba(217,99,18,0.55) 0%, rgba(217,99,18,0.25) 100%)',
  },
  back: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  edit: {
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  editText: { color: Colors.orangePressed, fontSize: 12, fontWeight: '600' },
  main: { paddingHorizontal: 16 },
  avatar: {
    marginTop: -40,
    width: 80,
    height: 80,
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  },
  avatarEmoji: { fontSize: 36 },
  name: { fontSize: 20, fontWeight: '700', color: Colors.text, marginTop: 12, letterSpacing: -0.3 },
  category: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  bio: { fontSize: 12, fontWeight: '500', color: Colors.textBody, lineHeight: 19, marginTop: 10 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  stat: {
    backgroundColor: Colors.divider,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 78,
    alignItems: 'center',
  },
  statValue: { fontSize: 16, fontWeight: '700', color: Colors.orangeDeep },
  statLabel: { fontSize: 10, fontWeight: '500', color: Colors.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.divider },
  infoIcon: { fontSize: 14, width: 20, textAlign: 'center' },
  infoText: { fontSize: 12, fontWeight: '600', color: Colors.textBody },
  update: { marginTop: 16, minHeight: 46 },
  updateText: { fontSize: 14 },
  posts: { gap: 12 },
});
