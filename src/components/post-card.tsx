import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius } from '@/constants/theme';

type Props = { author: string; avatar: string; time: string; body: string };

export function PostCard({ author, avatar, time, body }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji}>{avatar}</Text>
        </View>
        <View>
          <Text style={styles.author}>{author}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
      </View>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surfaceMuted, borderRadius: Radius.lg, padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 16 },
  author: { fontSize: 12, fontWeight: '700', color: Colors.text },
  time: { fontSize: 11, color: Colors.textSubtle, marginTop: 1 },
  body: { fontSize: 12, fontWeight: '500', color: Colors.textBody, lineHeight: 18, marginTop: 10 },
});
