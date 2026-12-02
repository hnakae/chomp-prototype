import { StyleSheet, Text, TextInput, type TextInputProps } from 'react-native';

import { Colors, Radius } from '@/constants/theme';

export function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function TextField({ style, ...props }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={Colors.textMuted}
      style={[styles.input, props.multiline && styles.multiline, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: Colors.textBody,
  },
  multiline: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
});
