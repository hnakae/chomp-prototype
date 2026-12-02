import { Pressable, StyleSheet, Text, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Colors, Radius } from '@/constants/theme';

type Variant = 'primary' | 'inverse' | 'glass' | 'dashed' | 'text';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
};

export function Button({ label, onPress, variant = 'primary', style, textStyle, accessibilityLabel }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={[styles.label, labelStyles[variant], textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  label: { fontSize: 15, fontWeight: '700' },
});

const variantStyles = StyleSheet.create({
  primary: { backgroundColor: Colors.orange },
  inverse: { backgroundColor: Colors.white },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  dashed: {
    backgroundColor: Colors.orangeTint,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.orange,
    borderRadius: Radius.lg,
  },
  text: { minHeight: 32, backgroundColor: 'transparent' },
});

const labelStyles = StyleSheet.create({
  primary: { color: Colors.white },
  inverse: { color: Colors.orange },
  glass: { color: Colors.white, fontSize: 14, fontWeight: '600' },
  dashed: { color: Colors.orange, fontSize: 13.5, fontWeight: '600' },
  text: { color: Colors.textMuted, fontSize: 12, fontWeight: '600' },
});
