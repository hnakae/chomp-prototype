import { Pressable, StyleSheet, Text, View } from 'react-native';

const ON = '#FF6B00';
const OFF = '#E3E2E7';
const LABELS = ['', 'Not for me', 'It was okay', 'Good', 'Really good', 'Must order'];

/** Tappable 1–5 star input with a word label for the chosen score. */
export function StarInput({
  value,
  onChange,
  size = 34,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  size?: number;
  /** Accessibility name of what is being rated, e.g. the dish. */
  label: string;
}) {
  return (
    <View style={styles.inputRow}>
      <View style={styles.stars} accessibilityRole="adjustable" accessibilityLabel={`Rate ${label}`} accessibilityValue={{ min: 0, max: 5, now: value }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}
            accessibilityState={{ selected: value === n }}
            hitSlop={4}
            onPress={() => onChange(n)}
            style={({ pressed }) => [styles.starHit, pressed && { transform: [{ scale: 0.88 }] }]}>
            <Text style={{ fontSize: size, lineHeight: size + 4, color: n <= value ? ON : OFF }}>★</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[styles.word, { color: value ? ON : '#8F7065' }]}>{value ? LABELS[value] : 'Tap to rate'}</Text>
    </View>
  );
}

/** Read-only row of small stars for a whole-number rating. */
export function StarRow({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <Text accessibilityLabel={`${value} out of 5 stars`} style={{ fontSize: size, letterSpacing: 1 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Text key={n} style={{ color: n <= value ? ON : OFF }}>
          ★
        </Text>
      ))}
    </Text>
  );
}

const styles = StyleSheet.create({
  inputRow: { gap: 2 },
  stars: { flexDirection: 'row', gap: 2 },
  starHit: { paddingHorizontal: 2 },
  word: { fontSize: 13, fontWeight: '600', paddingLeft: 4 },
});
