import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';

const TOTAL_STEPS = 4;

type Props = { step: number; title: string; subtitle: string };

export function SignupHeader({ step, title, subtitle }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.navRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={12}
          onPress={() => router.back()}
          style={styles.back}>
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <Text style={styles.step}>
          Step {step} of {TOTAL_STEPS}
        </Text>
      </View>

      <View
        style={styles.progress}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: TOTAL_STEPS, now: step }}>
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <View key={i} style={[styles.segment, i < step && styles.segmentActive]} />
        ))}
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.orange,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  navRow: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  back: { position: 'absolute', left: 0 },
  backArrow: { color: Colors.white, fontSize: 22, fontWeight: '600' },
  step: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '500', letterSpacing: 0.4 },
  progress: { flexDirection: 'row', gap: 6, marginBottom: 20 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  segmentActive: { backgroundColor: Colors.white },
  title: { color: Colors.white, fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 12.5, marginTop: 4, lineHeight: 17 },
});
