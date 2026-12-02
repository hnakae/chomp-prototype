// 7. Business Signup · Step 3 of 4
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { SignupHeader } from '@/components/signup-header';
import { Colors } from '@/constants/theme';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export default function BusinessHoursStep() {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<Record<string, boolean>>(
    Object.fromEntries(DAYS.map((d) => [d, true])),
  );

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <SignupHeader
          step={3}
          title="Hours & availability"
          subtitle="Customers check this before visiting. Keep it current!"
        />
        <View style={styles.body}>
          <View>
            {DAYS.map((day, i) => {
              const isOpen = open[day];
              return (
                <View key={day} style={[styles.row, i > 0 && styles.rowDivider]}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isOpen }}
                    accessibilityLabel={`${day} open`}
                    hitSlop={8}
                    onPress={() => setOpen((prev) => ({ ...prev, [day]: !prev[day] }))}
                    style={styles.dayToggle}>
                    <View style={[styles.checkbox, isOpen && styles.checkboxOn]}>
                      {isOpen && <Text style={styles.check}>✓</Text>}
                    </View>
                    <Text style={styles.day}>{day}</Text>
                  </Pressable>

                  {isOpen ? (
                    <View style={styles.times}>
                      <TimeField value="11:00 AM" />
                      <Text style={styles.to}>to</Text>
                      <TimeField value="10:00 PM" />
                    </View>
                  ) : (
                    <Text style={styles.closed}>Closed</Text>
                  )}
                </View>
              );
            })}
          </View>

          <View style={[styles.actions, { paddingBottom: insets.bottom + 8 }]}>
            <Button
              label="Next: Build Your Menu →"
              textStyle={styles.nextText}
              onPress={() => router.push('/business/signup/menu')}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function TimeField({ value }: { value: string }) {
  return (
    <Pressable accessibilityRole="button" style={styles.time}>
      <Text style={styles.timeText}>{value}</Text>
      <Text style={styles.clock}>🕒</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flexGrow: 1 },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 12, justifyContent: 'space-between' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: Colors.divider },
  dayToggle: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.dashed,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: Colors.orange, borderColor: Colors.orange },
  check: { color: Colors.white, fontSize: 11, fontWeight: '800' },
  day: { fontSize: 14, fontWeight: '600', color: Colors.textBody, width: 36 },
  times: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.divider,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: 100,
  },
  timeText: { fontSize: 12, fontWeight: '500', color: Colors.textBody },
  clock: { fontSize: 11 },
  to: { fontSize: 12, color: Colors.textSubtle },
  closed: { fontSize: 12, fontWeight: '500', color: Colors.textSubtle },
  actions: { paddingTop: 16 },
  nextText: { fontSize: 14, fontWeight: '600' },
});
