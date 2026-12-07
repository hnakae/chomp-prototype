// 3. User Sign In
import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { GmailKeyAboveKeyboard, GmailKeyUnderField } from '@/components/gmail-key';
import { Colors, Radius } from '@/constants/theme';

export default function UserSignInScreen() {
  return <UserSignInView onSignIn={() => router.replace('/home')} onSocial={() => router.replace('/home')} />;
}

type ViewProps = {
  onSignIn: (email: string, password: string) => void;
  onSocial: () => void;
  /** Shown under the password field (Design C uses it for wrong-password errors). */
  error?: string | null;
  busy?: boolean;
  /** Design C: shows "Forgot password?" under the password field. */
  onForgot?: () => void;
  /** Design C: hides the Apple/Google buttons until real social sign-in exists. */
  hideSocial?: boolean;
};

/** The Design A sign-in screen; Design C reuses it with real authentication. */
export function UserSignInView({ onSignIn, onSocial, error, busy, onForgot, hideSocial }: ViewProps) {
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
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={12}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
              <Text style={styles.close}>×</Text>
            </Pressable>
          </View>

          <View style={styles.main}>
            <View style={styles.header}>
              <Text style={styles.logo}>🥑</Text>
              <Text style={styles.title}>Welcome back!</Text>
              <Text style={styles.subtitle}>
                Sign in to save spots, build lists, and follow your favorite local food
              </Text>
            </View>

            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor="rgba(255,255,255,0.75)"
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
                placeholderTextColor="rgba(255,255,255,0.75)"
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
                label={busy ? 'Signing in…' : 'Sign In'}
                variant="inverse"
                style={[styles.submit, busy && { opacity: 0.7 }]}
                onPress={signIn}
              />
            </View>

            {hideSocial ? null : (
              <>
                <View style={styles.divider}>
                  <View style={styles.line} />
                  <Text style={styles.or}>or</Text>
                  <View style={styles.line} />
                </View>

                <View style={styles.social}>
                  <Button label="🍎  Continue with Apple" variant="glass" onPress={onSocial} />
                  <Button label="🔵  Continue with Google" variant="glass" onPress={onSocial} />
                </View>
              </>
            )}
          </View>

          {/* The whole line is the tap target (a finger-sized row, not just the underlined words).
              Sign-in is a sheet; sheet=1 opens Create account as a sheet over it. */}
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="New here? Create a free account"
            hitSlop={8}
            onPress={() => router.push({ pathname: '/create-account', params: { sheet: '1' } })}
            style={({ pressed }) => [styles.footerTap, pressed && { opacity: 0.6 }]}>
            <Text style={styles.footer}>
              New here? <Text style={styles.footerLink}>Create a free account →</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
      <GmailKeyAboveKeyboard email={email} visible={emailFocused} onPick={pickGmail} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: Colors.orange },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },
  topBar: { height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  close: { color: 'rgba(255,255,255,0.95)', fontSize: 32, fontWeight: '300' },
  main: { flex: 1, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 28 },
  logo: { fontSize: 52, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.white, letterSpacing: -0.4, marginBottom: 8 },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.95)',
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: 260,
  },
  form: { gap: 14 },
  input: {
    height: 50,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    color: Colors.white,
    fontSize: 15,
  },
  submit: { height: 50, marginTop: 6 },
  forgot: { alignSelf: 'flex-end', marginTop: -4 },
  forgotText: { color: Colors.white, fontSize: 13, fontWeight: '600', textDecorationLine: 'underline' },
  error: {
    color: Colors.white,
    backgroundColor: 'rgba(120,20,0,0.35)',
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.35)' },
  or: { paddingHorizontal: 12, fontSize: 12, fontWeight: '500', color: 'rgba(255,255,255,0.8)' },
  social: { gap: 12 },
  footerTap: { marginTop: 14, paddingVertical: 10 },
  footer: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  footerLink: { fontWeight: '700', textDecorationLine: 'underline' },
});
