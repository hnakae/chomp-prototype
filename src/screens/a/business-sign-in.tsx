// 4. Business Sign In
import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { GmailKeyAboveKeyboard, GmailKeyUnderField } from '@/components/gmail-key';
import { useLightStatusBar } from '@/components/light-status-bar';
import { Colors, Radius } from '@/constants/theme';

export default function BusinessSignInScreen() {
  return <BusinessSignInView onSignIn={() => router.replace('/business/profile')} />;
}

type ViewProps = {
  onSignIn: (email: string, password: string) => void;
  /** Shown under the password field (Design C uses it for wrong-password errors). */
  error?: string | null;
  busy?: boolean;
  /** Design C: shows "Forgot password?" under the password field. */
  onForgot?: () => void;
};

/** The Design A business sign-in screen; Design C reuses it with real authentication. */
export function BusinessSignInView({ onSignIn, error, busy, onForgot }: ViewProps) {
  useLightStatusBar();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const signIn = () => {
    if (!busy) onSignIn(email, password);
  };

  // The "@gmail.com" key: finish the address, then go straight to the password.
  const pickGmail = (full: string) => {
    setEmail(full);
    passwordRef.current?.focus();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.center}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.icon}>🏪</Text>
            <Text style={styles.title}>Business Login</Text>
            <Text style={styles.subtitle}>Manage your Chomp business profile</Text>
          </View>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Business email"
              placeholderTextColor={Colors.darkMuted}
              autoComplete="email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
            />
            <GmailKeyUnderField email={email} visible={emailFocused} onPick={pickGmail} />
            <TextInput
              ref={passwordRef}
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={Colors.darkMuted}
              autoComplete="current-password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={signIn}
            />
            {onForgot ? (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={onForgot} style={styles.forgot}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>
            ) : null}
            {error ? (
              <Text style={styles.error} accessibilityRole="alert">
                {error}
              </Text>
            ) : null}
            <Button
              label={busy ? 'Signing in…' : 'Sign In to Dashboard'}
              style={[styles.submit, busy && { opacity: 0.7 }]}
              textStyle={styles.submitText}
              onPress={signIn}
            />
          </View>

          <View style={styles.footer}>
            {/* The whole line is the tap target, not just the orange words. */}
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="New business? Create a free page"
              hitSlop={8}
              onPress={() => router.push('/business/signup/details')}
              style={({ pressed }) => [styles.footerTap, pressed && { opacity: 0.6 }]}>
              <Text style={styles.footerText}>
                New business? <Text style={styles.footerLink}>Create a free page →</Text>
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.back()}>
              <Text style={styles.back}>← Back</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
      <GmailKeyAboveKeyboard email={email} visible={emailFocused} onPick={pickGmail} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.darkBg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  content: { width: '100%', maxWidth: 340, alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 32 },
  icon: { fontSize: 52, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: '700', color: Colors.white, letterSpacing: -0.4 },
  subtitle: { fontSize: 13, color: Colors.darkMuted, marginTop: 6 },
  form: { width: '100%', gap: 14 },
  input: {
    backgroundColor: Colors.darkField,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: Colors.white,
  },
  error: {
    color: '#FFB4A9',
    backgroundColor: 'rgba(255,90,70,0.12)',
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    fontWeight: '500',
  },
  submit: { marginTop: 4, minHeight: 50 },
  forgot: { alignSelf: 'flex-end', marginTop: -4 },
  forgotText: { color: Colors.darkMuted, fontSize: 13, fontWeight: '600', textDecorationLine: 'underline' },
  submitText: { fontWeight: '600' },
  // footerTap's padding makes up the rest of the original 20pt top margin and 16pt gap.
  footer: { marginTop: 8, alignItems: 'center', gap: 4 },
  footerTap: { paddingVertical: 12, paddingHorizontal: 16 },
  footerText: { fontSize: 12, color: Colors.darkMuted },
  footerLink: { color: Colors.orange, fontWeight: '500' },
  back: { fontSize: 12, color: '#8E8E8E' },
});
