// Business Signup · Step 3 of 4 — Design C: the Design A hours table, now editable. Tap a time
// to pick a new one; "Copy Monday to every day" saves retyping.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { SignupHeader } from '@/components/signup-header';
import { Colors } from '@/constants/theme';
import { formatMinutes } from '@/lib/hours';

import { updateDraft, useDraft, WEEK, type DraftDay } from './signup-draft';

// 6 AM through 2 AM the next morning, every 30 minutes (values past 1440 are after midnight).
const TIMES = Array.from({ length: 41 }, (_, i) => 360 + i * 30);

type Editing = { day: number; field: 'open_min' | 'close_min' } | null;

export default function BusinessHoursStepC() {
  const insets = useSafeAreaInsets();
  const d = useDraft();
  const [editing, setEditing] = useState<Editing>(null);

  const setDay = (day: number, patch: Partial<DraftDay>) =>
    updateDraft((prev) => ({
      hours: prev.hours.map((h) => {
        if (h.day !== day) return h;
        const next = { ...h, ...patch };
        // Keep closing after opening.
        if (next.close_min <= next.open_min) next.close_min = Math.min(next.open_min + 60, TIMES[TIMES.length - 1]);
        return next;
      }),
    }));

  const copyMonday = () => {
    const mon = d.hours.find((h) => h.day === 1)!;
    updateDraft((prev) => ({ hours: prev.hours.map((h) => ({ ...h, open: mon.open, open_min: mon.open_min, close_min: mon.close_min })) }));
    setEditing(null);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <SignupHeader step={3} title="Hours & availability" subtitle="Customers check this before visiting. Keep it current!" />
        <View style={styles.body}>
          <View>
            {WEEK.map(({ day, short }, i) => {
              const h = d.hours.find((x) => x.day === day)!;
              const open = editing?.day === day ? editing.field : null;
              return (
                <View key={day} style={i > 0 && styles.rowDivider}>
                  <View style={styles.row}>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: h.open }}
                      accessibilityLabel={`${short} open`}
                      hitSlop={8}
                      onPress={() => {
                        setDay(day, { open: !h.open });
                        if (editing?.day === day) setEditing(null);
                      }}
                      style={styles.dayToggle}>
                      <View style={[styles.checkbox, h.open && styles.checkboxOn]}>{h.open && <Text style={styles.check}>✓</Text>}</View>
                      <Text style={styles.day}>{short}</Text>
                    </Pressable>

                    {h.open ? (
                      <View style={styles.times}>
                        <TimeField
                          label={`${short} opens`}
                          value={h.open_min}
                          active={open === 'open_min'}
                          onPress={() => setEditing(open === 'open_min' ? null : { day, field: 'open_min' })}
                        />
                        <Text style={styles.to}>to</Text>
                        <TimeField
                          label={`${short} closes`}
                          value={h.close_min}
                          active={open === 'close_min'}
                          onPress={() => setEditing(open === 'close_min' ? null : { day, field: 'close_min' })}
                        />
                      </View>
                    ) : (
                      <Text style={styles.closed}>Closed</Text>
                    )}
                  </View>

                  {open && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.picker}>
                      {TIMES.filter((t) => (open === 'close_min' ? t > h.open_min : t < 1440)).map((t) => {
                        const selected = h[open] === t;
                        return (
                          <Pressable
                            key={t}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            onPress={() => {
                              setDay(day, { [open]: t });
                              setEditing(null);
                            }}
                            style={[styles.timeChip, selected && styles.timeChipOn]}>
                            <Text style={[styles.timeChipText, selected && styles.timeChipTextOn]}>{formatMinutes(t)}</Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  )}
                </View>
              );
            })}
          </View>

          <View style={[styles.actions, { paddingBottom: insets.bottom + 8 }]}>
            <Button label="Copy Monday to every day" variant="text" onPress={copyMonday} />
            <Button label="Next: Build Your Menu →" textStyle={styles.nextText} onPress={() => router.push('/business/signup/menu')} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function TimeField({ label, value, active, onPress }: { label: string; value: number; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} at ${formatMinutes(value)}. Tap to change.`}
      onPress={onPress}
      style={[styles.time, active && styles.timeActive]}>
      <Text style={styles.timeText}>{formatMinutes(value)}</Text>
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
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: 104,
  },
  timeActive: { borderColor: Colors.orange, backgroundColor: '#FFF0E5' },
  timeText: { fontSize: 12, fontWeight: '500', color: Colors.textBody },
  clock: { fontSize: 11 },
  to: { fontSize: 12, color: Colors.textSubtle },
  closed: { fontSize: 12, fontWeight: '500', color: Colors.textSubtle },
  picker: { gap: 8, paddingBottom: 14 },
  timeChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: Colors.surfaceMuted },
  timeChipOn: { backgroundColor: Colors.orange },
  timeChipText: { fontSize: 12, fontWeight: '600', color: Colors.textBody },
  timeChipTextOn: { color: Colors.white },
  actions: { paddingTop: 16, gap: 6 },
  nextText: { fontSize: 14, fontWeight: '600' },
});
