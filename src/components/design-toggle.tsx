import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDesign, type Design } from '@/design/design-context';

// The desktop web design is only offered when running in a browser.
const OPTIONS: { value: Design; label: string }[] = [
  { value: 'A', label: 'A' },
  { value: 'B', label: 'B' },
  { value: 'C', label: 'C' },
  ...(Platform.OS === 'web' ? [{ value: 'W' as Design, label: 'Web' }] : []),
];

/** Prototype-only bar pinned above every screen for switching between design variants. */
export function DesignToggle() {
  const { design, setDesign } = useDesign();

  return (
    <SafeAreaView edges={['top']} style={styles.bar}>
      <View style={styles.row}>
        <Text style={styles.label}>Design</Text>
        <View style={styles.segmented} accessibilityRole="radiogroup">
          {OPTIONS.map(({ value, label }) => {
            const active = value === design;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                accessibilityLabel={`Design ${label}`}
                onPress={() => setDesign(value)}
                style={[styles.segment, active && styles.segmentActive]}>
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(60,60,67,0.29)',
  },
  row: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  label: { fontSize: 12, fontWeight: '600', color: '#6B7280', letterSpacing: 0.3 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#EEEDF3',
    borderRadius: 8,
    padding: 2,
  },
  segment: {
    width: 44,
    height: 26,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: '#FFFFFF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
  },
  segmentText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  segmentTextActive: { color: '#1A1B1F' },
});
