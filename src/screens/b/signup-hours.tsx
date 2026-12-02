// 7. Business Signup · Step 3 of 4 — Design B
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';

import { B, T } from './theme';
import { Card, NavBar, PrimaryButton, SectionLabel, Separator, StepProgress } from './ui';

type Day = { day: string; open: boolean; from: string; to: string };

const INITIAL: Day[] = [
  { day: 'Mon', open: true, from: '11:00 AM', to: '10:00 PM' },
  { day: 'Tue', open: true, from: '11:00 AM', to: '10:00 PM' },
  { day: 'Wed', open: true, from: '11:00 AM', to: '10:00 PM' },
  { day: 'Thu', open: true, from: '11:00 AM', to: '10:00 PM' },
  { day: 'Fri', open: true, from: '11:00 AM', to: '11:30 PM' },
  { day: 'Sat', open: true, from: '10:00 AM', to: '11:30 PM' },
  { day: 'Sun', open: false, from: '11:00 AM', to: '10:00 PM' },
];

export default function SignupHoursB() {
  const insets = useSafeAreaInsets();
  const [days, setDays] = useState(INITIAL);
  const [applied, setApplied] = useState(false);

  const openCount = days.filter((d) => d.open).length;
  const status =
    openCount === 7
      ? 'Open every day (7 days a week) • Maximum discovery reach'
      : openCount === 0
        ? 'Marked as temporarily closed • Hidden from active search'
        : `Open ${openCount} days a week • Peak traffic expected Fri–Sat`;

  const toggleDay = (i: number) =>
    setDays((prev) => prev.map((d, idx) => (idx === i ? { ...d, open: !d.open } : d)));

  const applyMonday = () => {
    const mon = days[0];
    setDays((prev) => prev.map((d) => ({ ...d, open: true, from: mon.from, to: mon.to })));
    setApplied(true);
    setTimeout(() => setApplied(false), 1600);
  };

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: insets.top }}>
        <NavBar title="Business Signup" />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.pad}>
          <StepProgress step={3} trailing={<Text style={[T.caption2, { color: B.onSurfaceVariant }]}>75% Completed</Text>} />
          <Text style={[T.title1, { color: B.onSurface, marginTop: 16 }]}>Hours & availability</Text>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, marginTop: 4 }]}>
            Customers check this before visiting. Keep it current!
          </Text>
        </View>

        <View style={styles.pad}>
          <View style={styles.status}>
            <View style={styles.statusLeft}>
              <View style={styles.statusDot} />
              <View style={{ flex: 1 }}>
                <Text style={[T.footnote, { color: B.onSecondaryFixed, fontWeight: '600' }]}>Profile Status Preview</Text>
                <Text style={[T.caption1, { color: B.onSurfaceVariant }]}>{status}</Text>
              </View>
            </View>
            <Icon name="verified" size={20} color={B.secondary} />
          </View>
        </View>

        <View style={styles.pad}>
          <SectionLabel
            right={
              <Pressable accessibilityRole="button" onPress={applyMonday} style={styles.applyAll}>
                <Icon name={applied ? 'check' : 'auto_fix_high'} size={16} color={B.primaryContainer} />
                <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '600' }]}>
                  {applied ? 'Applied to all!' : 'Apply Mon to all'}
                </Text>
              </Pressable>
            }>
            Standard Weekly Schedule
          </SectionLabel>
          <Card style={{ overflow: 'hidden' }}>
            {days.map((d, i) => (
              <View key={d.day}>
                {i > 0 && <Separator inset={76} />}
                <View style={styles.row}>
                  <View style={styles.rowLeft}>
                    <Pressable
                      accessibilityRole="switch"
                      accessibilityState={{ checked: d.open }}
                      accessibilityLabel={`${d.day} open`}
                      onPress={() => toggleDay(i)}
                      style={[styles.switch, d.open && styles.switchOn]}>
                      <View style={[styles.knob, d.open && styles.knobOn]} />
                    </Pressable>
                    <Text style={[T.headline, { color: d.open ? B.onSurface : B.onSurfaceVariant }]}>{d.day}</Text>
                  </View>
                  {d.open ? (
                    <View style={styles.times}>
                      <View style={styles.timePill}>
                        <Icon name="schedule" size={14} color={B.onSurfaceVariant} />
                        <Text style={[T.footnote, styles.timeText]}>{d.from}</Text>
                      </View>
                      <Text style={[T.caption2, { color: B.onSurfaceVariant }]}>to</Text>
                      <View style={styles.timePill}>
                        <Text style={[T.footnote, styles.timeText]}>{d.to}</Text>
                        <Icon name="expand_more" size={13} color={B.onSurfaceVariant} />
                      </View>
                    </View>
                  ) : (
                    <Text style={[T.subheadline, styles.closed]}>Closed all day</Text>
                  )}
                </View>
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.pad}>
          <View style={styles.tip}>
            <View style={styles.tipIcon}>
              <Icon name="lightbulb" size={16} color={B.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[T.footnote, { color: B.onSurface, fontWeight: '600' }]}>Late night dining?</Text>
              <Text style={[T.caption1, { color: B.onSurfaceVariant, marginTop: 2 }]}>
                Spotlight filters highlight kitchens serving after 10 PM to late-night eaters nearby.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <PrimaryButton label="Next: Build Your Menu" onPress={() => router.push('/business/signup/menu')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  pad: { paddingHorizontal: 16, paddingTop: 12 },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(111,251,133,0.2)',
  },
  statusLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  statusDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: B.secondary },
  applyAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  row: {
    minHeight: 58,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 96 },
  switch: { width: 48, height: 28, borderRadius: 14, padding: 2, backgroundColor: B.highest },
  switchOn: { backgroundColor: B.primaryContainer },
  knob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: B.white,
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
  },
  knobOn: { transform: [{ translateX: 20 }] },
  times: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: B.low,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  timeText: { color: B.onSurface, fontWeight: '600' },
  closed: { color: B.onSurfaceVariant, fontStyle: 'italic', opacity: 0.5, paddingRight: 8 },
  tip: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: B.lowest,
    borderRadius: 12,
    padding: 12,
    boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
  },
  tipIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: 'rgba(255,255,255,0.95)',
    boxShadow: '0 -4px 16px rgba(0,0,0,0.06)',
  },
});
