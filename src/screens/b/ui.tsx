import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icon';

import { B, T, shadowSm } from './theme';

export function goBack(fallback: '/' | '/home' = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** iOS-style navigation bar: orange "‹ Back", centered title, optional trailing actions. */
export function NavBar({ title, right, background = B.grouped }: { title: string; right?: ReactNode; background?: string }) {
  return (
    <View style={[styles.navBar, { backgroundColor: background }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={8}
        onPress={() => goBack()}
        style={styles.navBack}>
        <Icon name="arrow_back_ios_new" size={20} color={B.primaryContainer} />
        <Text style={[T.body, { color: B.primaryContainer }]}>Back</Text>
      </Pressable>
      <Text style={[T.headline, styles.navTitle]} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.navRight}>{right}</View>
    </View>
  );
}

/**
 * Header used on the tab screens: flame badge + title + avatar.
 * Design C passes its own `logo` (the Design A avocado) and `right` content.
 */
export function TabHeader({
  title,
  logo,
  right,
  onLogoPress,
  logoLabel = 'Go to Home',
}: {
  title: string;
  logo?: ReactNode;
  right?: ReactNode;
  /** Makes the logo badge a link (Design C: back to the home screen). */
  onLogoPress?: () => void;
  logoLabel?: string;
}) {
  const badge = logo ?? <Icon name="local_fire_department" size={22} color={B.primaryContainer} />;
  return (
    <View style={styles.tabHeader}>
      <View style={styles.tabHeaderLeft}>
        {onLogoPress ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={logoLabel}
            hitSlop={6}
            onPress={onLogoPress}
            style={({ pressed }) => [styles.flameBadge, pressed && { opacity: 0.7 }]}>
            {badge}
          </Pressable>
        ) : (
          <View style={styles.flameBadge}>{badge}</View>
        )}
        <Text style={[T.headline, { color: B.onSurface }]}>{title}</Text>
      </View>
      {right ?? (
        <View style={styles.avatarDot}>
          <Icon name="person" size={18} color={B.white} />
        </View>
      )}
    </View>
  );
}

export function PrimaryButton({
  label,
  icon = 'arrow_forward',
  onPress,
  style,
}: {
  label: string;
  icon?: IconName | null;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.primary, pressed && styles.pressed, style]}>
      <Text style={[T.headline, { color: B.white }]}>{label}</Text>
      {icon && <Icon name={icon} size={20} color={B.white} />}
    </Pressable>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={styles.textButton}>
      <Text style={[T.subheadline, { color: B.onSurfaceVariant, fontWeight: '500' }]}>{label}</Text>
    </Pressable>
  );
}

/** "Step N of 4" label + 4-segment progress bar used by the business signup flow. */
export function StepProgress({ step, trailing }: { step: number; trailing?: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.stepRow}>
        <Text style={[T.caption1, styles.stepLabel]}>Step {step} of 4</Text>
        {trailing}
      </View>
      <View
        style={styles.segments}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: 4, now: step }}>
        {[1, 2, 3, 4].map((n) => (
          <View key={n} style={[styles.segment, n <= step && { backgroundColor: B.primaryContainer }]} />
        ))}
      </View>
    </View>
  );
}

export function SectionLabel({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.sectionLabelRow}>
      <Text style={[T.footnote, styles.sectionLabel]}>{children}</Text>
      {right}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Separator({ inset = 16 }: { inset?: number }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: B.highest, marginLeft: inset }} />;
}

const styles = StyleSheet.create({
  navBar: {
    height: 52,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBack: { flexDirection: 'row', alignItems: 'center', minWidth: 76, gap: 2 },
  navTitle: { color: B.onSurface, flex: 1, textAlign: 'center' },
  navRight: { minWidth: 76, flexDirection: 'row', justifyContent: 'flex-end', gap: 4 },
  tabHeader: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: B.surface,
  },
  tabHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flameBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: B.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    height: 50,
    borderRadius: 12,
    backgroundColor: B.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0 4px 10px rgba(255,96,0,0.25)',
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.92 },
  textButton: { height: 40, alignItems: 'center', justifyContent: 'center' },
  stepRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepLabel: { color: B.primary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: B.highest },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  sectionLabel: {
    color: B.onSurfaceVariant,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  card: { backgroundColor: B.lowest, borderRadius: 12, boxShadow: shadowSm },
});
