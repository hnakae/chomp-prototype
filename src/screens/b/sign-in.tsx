// 3. User Sign In — Design B
import { router } from 'expo-router';
import { useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';

import { B, T } from './theme';
import { PrimaryButton } from './ui';

export default function SignInB() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const signIn = () => router.replace('/home');

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.sheet}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.close}>
            <Icon name="close" size={18} color={B.onSurfaceVariant} />
          </Pressable>

          <View style={styles.badge}>
            <Text style={{ fontSize: 34 }}>🥑</Text>
          </View>
          <Text style={[T.title1, styles.center, { color: B.onSurface }]}>Welcome back!</Text>
          <Text style={[T.subheadline, styles.center, styles.subtitle]}>
            Sign in to save spots, build lists, and follow your favorite local food.
          </Text>

          <View style={styles.form}>
            <View style={styles.field}>
              <Icon name="mail" size={20} color={B.outline} />
              <TextInput
                style={[T.body, styles.input]}
                placeholder="Email address"
                placeholderTextColor={B.outline}
                autoComplete="email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              {email.length > 0 && (
                <Pressable accessibilityLabel="Clear email" onPress={() => setEmail('')} style={styles.clear}>
                  <Icon name="close" size={12} color={B.onSurfaceVariant} />
                </Pressable>
              )}
            </View>
            <View style={styles.field}>
              <Icon name="lock" size={20} color={B.outline} />
              <TextInput
                style={[T.body, styles.input]}
                placeholder="Password"
                placeholderTextColor={B.outline}
                autoComplete="current-password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onSubmitEditing={signIn}
              />
              <Pressable
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                onPress={() => setShowPassword((s) => !s)}
                hitSlop={8}>
                <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={20} color={B.outline} />
              </Pressable>
            </View>
            <Pressable style={styles.forgot} accessibilityRole="button">
              <Text style={[T.footnote, { color: B.accent, fontWeight: '600' }]}>Forgot password?</Text>
            </Pressable>
            <PrimaryButton label="Sign In" onPress={signIn} style={{ marginTop: 4 }} />
          </View>

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={[T.caption2, styles.or]}>OR</Text>
            <View style={styles.line} />
          </View>

          <View style={{ gap: 10 }}>
            <Pressable accessibilityRole="button" onPress={signIn} style={[styles.sso, { backgroundColor: B.onSurface }]}>
              {/* U+F8FF is the Apple logo, which only renders in Apple system fonts. */}
              {Platform.OS === 'ios' && <Text style={{ fontSize: 16, color: B.surface }}>{''}</Text>}
              <Text style={[T.subheadline, { color: B.surface, fontWeight: '600' }]}>Continue with Apple</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={signIn} style={[styles.sso, { backgroundColor: B.high }]}>
              <Text style={styles.googleG}>G</Text>
              <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>Continue with Google</Text>
            </Pressable>
          </View>

          <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/create-account', params: { sheet: '1' } })} style={styles.signup}>
            <Text style={[T.subheadline, { color: B.onSurfaceVariant }]}>
              New here? <Text style={{ color: B.accent, fontWeight: '600' }}>Create a free account →</Text>
            </Text>
          </Pressable>
        </View>
        <Text style={[T.caption2, styles.legal]}>
          By signing in, you agree to Chomp&apos;s Terms of Service and Privacy Policy.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: B.primaryContainer,
    backgroundImage: 'linear-gradient(180deg, #FF6000 0%, #FF6B00 50%, #A63C00 100%)',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  sheet: {
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: 24,
    boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
  },
  close: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(227,226,231,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  badge: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(111,251,133,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  center: { textAlign: 'center' },
  subtitle: { color: B.onSurfaceVariant, marginTop: 6, paddingHorizontal: 12 },
  form: { marginTop: 24, gap: 12 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: B.low,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
  },
  input: { flex: 1, color: B.onSurface, height: '100%' },
  clear: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: B.highest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgot: { alignSelf: 'flex-end', paddingRight: 4 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: B.highest },
  or: { color: B.outline, paddingHorizontal: 12, letterSpacing: 0.8 },
  sso: {
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleG: { fontSize: 16, fontWeight: '800', color: '#4285F4' },
  signup: { marginTop: 24, alignItems: 'center' },
  legal: { color: 'rgba(55,14,0,0.8)', textAlign: 'center', marginTop: 16, paddingHorizontal: 24, lineHeight: 16 },
});
