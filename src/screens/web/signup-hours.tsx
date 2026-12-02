// 7. Business Signup · Step 3 of 4 — Web
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';

import { PrimaryPill, SignupCard } from './signup-card';
import { R, T, W, shadowSm, useBreakpoints } from './theme';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const OPEN_TIMES = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'];
const CLOSE_TIMES = ['08:00 PM', '09:00 PM', '10:00 PM', '11:00 PM'];

type Day = { open: boolean; from: string; to: string };

export default function SignupHoursWeb() {
  const { sm } = useBreakpoints();
  const [days, setDays] = useState<Day[]>(DAYS.map(() => ({ open: true, from: '11:00 AM', to: '10:00 PM' })));

  const update = (i: number, patch: Partial<Day>) =>
    setDays((prev) => prev.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));

  const applyMonday = () => setDays((prev) => prev.map(() => ({ ...prev[0] })));

  return (
    <SignupCard
      step={3}
      rightLabel="Business Profile"
      rightIcon="schedule"
      title="Hours & availability"
      subtitle="Customers check this before visiting. Keep it current!">
      <View style={styles.topRow}>
        <Text style={[T.labelMd, { color: W.onSurfaceVariant }]}>Weekly operating schedule</Text>
        <Pressable
          accessibilityRole="button"
          onPress={applyMonday}
          style={({ hovered }) => [styles.applyAll, hovered && { backgroundColor: W.primaryFixedDim }]}>
          <Icon name="content_copy" size={16} color={W.primary} />
          <Text style={[T.labelSm, { color: W.primary }]}>Apply Mon to all</Text>
        </Pressable>
      </View>

      <View style={{ gap: 10 }}>
        {DAYS.map((day, i) => {
          const d = days[i];
          return (
            <View key={day} style={[styles.row, { flexWrap: sm ? 'nowrap' : 'wrap' }]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: d.open }}
                accessibilityLabel={`${day} open`}
                onPress={() => update(i, { open: !d.open })}
                style={styles.dayToggle}>
                <View style={[styles.box, d.open ? styles.boxOn : styles.boxOff]}>
                  {d.open && <Icon name="check" size={16} color={W.white} />}
                </View>
                <Text style={[T.labelLg, { color: W.onSurface }]}>{day}</Text>
              </Pressable>
              <View style={[styles.times, !d.open && styles.timesOff]}>
                <TimeSelect value={d.from} options={OPEN_TIMES} disabled={!d.open} onChange={(v) => update(i, { from: v })} />
                <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>to</Text>
                <TimeSelect value={d.to} options={CLOSE_TIMES} disabled={!d.open} onChange={(v) => update(i, { to: v })} />
              </View>
            </View>
          );
        })}
      </View>

      <PrimaryPill label="Next: Build Your Menu →" onPress={() => router.push('/business/signup/menu')} />
    </SignupCard>
  );
}

/** Cycles through the design's time options on click (stands in for the HTML <select>). */
function TimeSelect({
  value,
  options,
  disabled,
  onChange,
}: {
  value: string;
  options: string[];
  disabled: boolean;
  onChange: (v: string) => void;
}) {
  const nextValue = options[(options.indexOf(value) + 1) % options.length];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${value}, change time`}
      disabled={disabled}
      onPress={() => onChange(nextValue)}
      style={styles.select}>
      <Text style={[T.bodyMd, { color: W.onSurface }]}>{value}</Text>
      <Icon name="expand_more" size={16} color={W.onSurfaceVariant} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  applyAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: W.primaryFixed,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: R.pill,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: W.low,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: R.sm,
  },
  dayToggle: { flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 110 },
  box: { width: 20, height: 20, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: W.primaryContainer },
  boxOff: { backgroundColor: W.highest },
  times: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, justifyContent: 'flex-end' },
  timesOff: { opacity: 0.4 },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: W.lowest,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: R.sm,
    boxShadow: shadowSm,
  },
});
