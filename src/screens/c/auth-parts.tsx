// Shared layout for the Design C account screens (create account, confirm email, forgot
// password). They match the Design A sign-in screens: orange for diners, dark for businesses.
import { router } from 'expo-router';
import type { ComponentRef, ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { useLightStatusBar } from '@/components/light-status-bar';
import { Colors, Radius } from '@/constants/theme';

export type AuthTone = 'diner' | 'business';

export function AuthShell({
  tone,
  icon,
  header,
  title,
  subtitle,
  children,
  footer,
  overlay,
  hideBack,
}: {
  tone: AuthTone;
  icon: string;
  /** Shown instead of the emoji icon (Add photo puts its photo picker here). */
  header?: ReactNode;
  /** No back arrow: for a step with nothing to go back to (Add photo, after sign-up). */
  hideBack?: boolean;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Drawn over the whole screen, outside the scrolling form: the iOS "@gmail.com" key. */
  overlay?: ReactNode;
}) {
  const t = tones[tone];
  useLightStatusBar(tone === 'business');
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: t.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.topBar}>
            {hideBack ? null : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                hitSlop={12}
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
                <Text style={[styles.back, { color: t.text }]}>←</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.main}>
            <View style={styles.header}>
              {header ?? <Text style={styles.icon}>{icon}</Text>}
              <Text style={[styles.title, { color: t.text }]}>{title}</Text>
              {subtitle ? <Text style={[styles.subtitle, { color: t.muted }]}>{subtitle}</Text> : null}
            </View>
            <View style={styles.form}>{children}</View>
          </View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
      {overlay}
    </SafeAreaView>
  );
}

export function AuthField({
  tone,
  style,
  ref,
  ...props
}: TextInputProps & { tone: AuthTone; ref?: Ref<ComponentRef<typeof TextInput>> }) {
  const t = tones[tone];
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={t.placeholder}
      style={[styles.input, { backgroundColor: t.field, borderColor: t.border, color: t.text }, style]}
      {...props}
    />
  );
}

/** A 6-digit code field (the phone offers the code from the email/SMS keyboard bar). */
export function CodeField({ tone, value, onChangeText, onSubmitEditing }: {
  tone: AuthTone;
  value: string;
  onChangeText: (code: string) => void;
  onSubmitEditing?: () => void;
}) {
  return (
    <AuthField
      tone={tone}
      value={value}
      onChangeText={(text) => onChangeText(text.replace(/\D/g, '').slice(0, 6))}
      onSubmitEditing={onSubmitEditing}
      placeholder="6-digit code"
      keyboardType="number-pad"
      textContentType="oneTimeCode"
      autoComplete="one-time-code"
      maxLength={6}
      accessibilityLabel="6-digit code"
      style={styles.code}
    />
  );
}

export function AuthError({ tone, message }: { tone: AuthTone; message: string | null }) {
  if (!message) return null;
  const t = tones[tone];
  return (
    <Text style={[styles.error, { color: t.errorText, backgroundColor: t.errorBg }]} accessibilityRole="alert">
      {message}
    </Text>
  );
}

export function AuthButton({ tone, label, busyLabel, busy, onPress }: {
  tone: AuthTone;
  label: string;
  busyLabel: string;
  busy: boolean;
  onPress: () => void;
}) {
  return (
    <Button
      label={busy ? busyLabel : label}
      variant={tone === 'diner' ? 'inverse' : 'primary'}
      style={[styles.submit, busy && { opacity: 0.7 }]}
      onPress={busy ? undefined : onPress}
    />
  );
}

export function AuthLink({ tone, label, onPress, disabled }: {
  tone: AuthTone;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const t = tones[tone];
  return (
    <Pressable accessibilityRole="button" hitSlop={8} disabled={disabled} onPress={onPress} style={styles.link}>
      <Text style={[styles.linkText, { color: disabled ? t.placeholder : t.text }]}>{label}</Text>
    </Pressable>
  );
}

/** Plain text in the screen's muted color (footers, hints). */
export function AuthNote({ tone, children }: { tone: AuthTone; children: ReactNode }) {
  return <Text style={[styles.note, { color: tones[tone].muted }]}>{children}</Text>;
}

const tones = {
  diner: {
    background: Colors.orange,
    text: Colors.white,
    muted: 'rgba(255,255,255,0.95)',
    placeholder: 'rgba(255,255,255,0.75)',
    field: 'rgba(255,255,255,0.2)',
    border: 'rgba(255,255,255,0.3)',
    errorText: Colors.white,
    errorBg: 'rgba(120,20,0,0.35)',
  },
  business: {
    background: Colors.darkBg,
    text: Colors.white,
    muted: Colors.darkMuted,
    placeholder: Colors.darkMuted,
    field: Colors.darkField,
    border: Colors.darkBorder,
    errorText: '#FFB4A9',
    errorBg: 'rgba(255,90,70,0.12)',
  },
} as const;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32, width: '100%', maxWidth: 448, alignSelf: 'center' },
  topBar: { height: 44, justifyContent: 'center' },
  back: { fontSize: 26, fontWeight: '500' },
  main: { flex: 1, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 28 },
  icon: { fontSize: 52, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.4, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 13.5, lineHeight: 19, fontWeight: '500', textAlign: 'center', maxWidth: 300 },
  form: { gap: 14 },
  input: { height: 50, paddingHorizontal: 16, borderRadius: Radius.md, borderWidth: 1, fontSize: 15 },
  code: { fontSize: 24, fontWeight: '700', letterSpacing: 8, textAlign: 'center' },
  submit: { height: 50, marginTop: 6 },
  error: {
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  link: { alignSelf: 'center', paddingVertical: 4 },
  linkText: { fontSize: 13.5, fontWeight: '700', textDecorationLine: 'underline' },
  footer: { paddingTop: 24, gap: 10, alignItems: 'center' },
  note: { fontSize: 13, fontWeight: '500', textAlign: 'center' },
});
