import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Icon, type IconName } from '@/components/icon';

import { CardStage } from './shell';
import { R, T, W, shadowXl } from './theme';

/** Centered white card with the orange step header used by all four web signup steps. */
export function SignupCard(props: {
  step: number;
  rightLabel: string;
  rightIcon?: IconName;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <CardStage>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.circle, { right: -40, top: -40, width: 176, height: 176 }]} />
          <View style={[styles.circle, { right: 48, bottom: -48, width: 112, height: 112 }]} />
          <View style={styles.headerRow}>
            <View style={styles.stepPill}>
              {props.step === 1 && <Icon name="storefront" size={16} color={W.white} />}
              <Text style={[T.labelSm, styles.stepText]}>STEP {props.step} OF 4</Text>
            </View>
            <View style={styles.rightLabel}>
              {props.rightIcon && <Icon name={props.rightIcon} size={18} color="rgba(255,255,255,0.9)" />}
              <Text style={[T.labelMd, { color: 'rgba(255,255,255,0.9)' }]}>{props.rightLabel}</Text>
            </View>
          </View>
          <View
            style={styles.progress}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 1, max: 4, now: props.step }}>
            {[1, 2, 3, 4].map((n) => (
              <View key={n} style={[styles.segment, n <= props.step && { backgroundColor: W.white }]} />
            ))}
          </View>
          <Text style={[T.headlineLg, { color: W.white, marginBottom: 6 }]}>{props.title}</Text>
          <Text style={[T.bodyMd, { color: 'rgba(255,255,255,0.9)' }]}>{props.subtitle}</Text>
        </View>
        <View style={styles.body}>{props.children}</View>
      </View>
    </CardStage>
  );
}

export function FieldLabel({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.labelRow}>
      <Text style={[T.labelLg, { color: W.onSurface }]}>{children}</Text>
      {right}
    </View>
  );
}

export function IconField({ icon, ...props }: TextInputProps & { icon: IconName }) {
  return (
    <View style={styles.field}>
      <Icon name={icon} size={20} color={W.onSurfaceVariant} />
      <TextInput placeholderTextColor="rgba(90,65,54,0.6)" style={[T.bodyMd, styles.input]} {...props} />
    </View>
  );
}

export function PrimaryPill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ hovered }) => [styles.primary, hovered && { backgroundColor: W.primary }]}>
      <Text style={[T.labelLg, { color: W.white }]}>{label}</Text>
    </Pressable>
  );
}

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={{ alignSelf: 'center', paddingVertical: 4 }}>
      {({ hovered }) => (
        <Text style={[T.labelMd, { color: hovered ? W.primary : W.onSurfaceVariant }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 680,
    backgroundColor: W.lowest,
    borderRadius: R.lg,
    overflow: 'hidden',
    boxShadow: shadowXl,
  },
  header: { backgroundColor: W.primaryContainer, paddingHorizontal: 32, paddingTop: 32, paddingBottom: 32, overflow: 'hidden' },
  circle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 12 },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: R.pill,
  },
  stepText: { color: W.white, letterSpacing: 0.9 },
  rightLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progress: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)' },
  body: { padding: 32, gap: 24 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  field: {
    height: 48,
    borderRadius: R.sm,
    backgroundColor: W.low,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  input: { flex: 1, color: W.onSurface, height: '100%', outlineStyle: 'none' } as object,
  primary: {
    minHeight: 48,
    borderRadius: R.pill,
    backgroundColor: W.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    boxShadow: '0 4px 10px rgba(255,107,0,0.25)',
  },
});
