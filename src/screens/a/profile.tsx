// 11. User Profile
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Colors, Radius } from '@/constants/theme';
import { foodLists, recentCheckIns } from '@/data/mock';

const STATS = [
  { value: '47', label: 'Check-ins' },
  { value: '12', label: 'Lists' },
  { value: '134', label: 'Followers' },
];

export default function UserProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji} accessibilityLabel="User avatar">
            👩
          </Text>
        </View>
        <Text style={styles.name}>Alex Rivera</Text>
        <Text style={styles.handle}>@alexeats · Portland, OR</Text>
        <View style={styles.stats}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.body}>
        <View>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Food Lists</Text>
            <Text style={styles.link}>+ New List</Text>
          </View>
          <Button
            label="+ Create a New Food List"
            variant="dashed"
            style={styles.createList}
            textStyle={styles.createListText}
          />
          <View style={styles.lists}>
            {foodLists.map((list) => (
              <View key={list.title} style={styles.listCard}>
                <View style={styles.flex}>
                  <Text style={styles.listTitle}>{list.title}</Text>
                  <Text style={styles.listMeta}>{list.meta}</Text>
                </View>
                <Text style={styles.listEmoji}>{list.emoji}</Text>
              </View>
            ))}
          </View>
        </View>

        <View>
          <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Recent Check-ins</Text>
          <View style={styles.checkIns}>
            {recentCheckIns.map(({ name, image }) => (
              <View key={name} style={styles.checkIn}>
                <Image
                  source={image}
                  style={styles.checkInThumb}
                  contentFit="cover"
                  transition={200}
                  accessible={false}
                />
                <Text style={styles.checkInName} numberOfLines={1}>
                  {name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  header: {
    backgroundColor: Colors.orange,
    paddingBottom: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarEmoji: { fontSize: 30 },
  name: { color: Colors.white, fontSize: 18, fontWeight: '700' },
  handle: { color: '#FFEDD5', fontSize: 12, marginTop: 2 },
  stats: { flexDirection: 'row', gap: 32, marginTop: 16 },
  stat: { alignItems: 'center' },
  statValue: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  statLabel: { color: '#FFEDD5', fontSize: 11 },
  body: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  link: { fontSize: 12, fontWeight: '600', color: Colors.orange },
  createList: { minHeight: 44, borderRadius: Radius.md, marginBottom: 12 },
  createListText: { fontSize: 12 },
  lists: { gap: 10 },
  listCard: {
    backgroundColor: Colors.divider,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: { flex: 1 },
  listTitle: { fontSize: 12, fontWeight: '700', color: Colors.text },
  listMeta: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  listEmoji: { fontSize: 20, marginLeft: 12 },
  checkIns: { flexDirection: 'row', gap: 8 },
  checkIn: { flex: 1, alignItems: 'center' },
  checkInThumb: {
    width: '100%',
    height: 48,
    borderRadius: 8,
    backgroundColor: Colors.divider,
    marginBottom: 6,
  },
  checkInName: { fontSize: 10, fontWeight: '600', color: Colors.textBody },
});
