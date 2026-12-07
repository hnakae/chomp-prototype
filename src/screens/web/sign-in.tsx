// 3. User Sign In — Web
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';

import { OrangeStage } from './shell';
import { R, T, W, shadowXl } from './theme';

export default function SignInWeb() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const submit = () => {
    if (!email.includes('@')) return setFeedback('Please enter a valid email address.');
    if (password.length < 6) return setFeedback('Password must be at least 6 characters.');
    router.replace('/home');
  };

  return (
    <OrangeStage>
      <View style={styles.card}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close sign in"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={styles.close}>
          <Icon name="close" size={20} color={W.white} />
        </Pressable>

        <View style={styles.badge}>
          <Text style={{ fontSize: 32 }}>🥑</Text>
        </View>
        <Text style={[T.displayLg, styles.center, { color: W.white, marginBottom: 8 }]}>Welcome back!</Text>
        <Text style={[T.bodyMd, styles.center, styles.subtitle]}>
          Sign in to save spots, build lists, and follow your favorite local food
        </Text>

        <View style={{ gap: 16 }}>
          <Field icon="mail" placeholder="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <Field
            icon="lock"
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secure={!show}
            onSubmit={submit}
            trailing={
              <Pressable accessibilityLabel="Toggle password visibility" onPress={() => setShow((s) => !s)}>
                <Icon name={show ? 'visibility_off' : 'visibility'} size={20} color="rgba(255,255,255,0.7)" />
              </Pressable>
            }
          />
          {feedback && <Text style={[T.bodySm, styles.feedback]}>{feedback}</Text>}
          <Pressable
            accessibilityRole="button"
            onPress={submit}
            style={({ hovered }) => [styles.submit, hovered && { transform: [{ scale: 1.01 }] }]}>
            <Text style={[T.labelLg, { color: W.primaryContainer }]}>Sign In</Text>
          </Pressable>
        </View>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={[T.labelSm, { color: 'rgba(255,255,255,0.75)' }]}>OR</Text>
          <View style={styles.line} />
        </View>

        <View style={{ gap: 12 }}>
          <SsoButton label="Continue with Apple" glyph="" onPress={() => router.replace('/home')} />
          <SsoButton label="Continue with Google" glyph="G" onPress={() => router.replace('/home')} />
        </View>

        <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/create-account', params: { sheet: '1' } })} style={{ marginTop: 32, alignSelf: 'center' }}>
          <Text style={[T.labelMd, { color: 'rgba(255,255,255,0.9)' }]}>New here? Create a free account →</Text>
        </Pressable>
      </View>
    </OrangeStage>
  );
}

function Field(props: {
  icon: IconName;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'email-address';
  secure?: boolean;
  onSubmit?: () => void;
  trailing?: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Icon name={props.icon} size={20} color="rgba(255,255,255,0.7)" />
      <TextInput
        style={[T.bodyMd, styles.input]}
        placeholder={props.placeholder}
        placeholderTextColor="rgba(255,255,255,0.7)"
        value={props.value}
        onChangeText={props.onChangeText}
        keyboardType={props.keyboardType}
        autoCapitalize="none"
        secureTextEntry={props.secure}
        onSubmitEditing={props.onSubmit}
      />
      {props.trailing}
    </View>
  );
}

function SsoButton({ label, glyph, onPress }: { label: string; glyph: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ hovered }) => [styles.sso, hovered && { backgroundColor: 'rgba(255,255,255,0.3)' }]}>
      {glyph ? <Text style={{ color: W.white, fontSize: 16, fontWeight: '800' }}>{glyph}</Text> : null}
      <Text style={[T.labelLg, { color: W.white }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 448,
    borderRadius: R.xl,
    padding: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    boxShadow: shadowXl,
    zIndex: 1,
  },
  close: {
    position: 'absolute',
    top: 24,
    right: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  badge: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  center: { textAlign: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.85)', maxWidth: 320, alignSelf: 'center', marginBottom: 32 },
  field: {
    height: 48,
    borderRadius: R.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  input: { flex: 1, color: W.white, height: '100%', outlineStyle: 'none' } as object,
  feedback: {
    color: W.white,
    backgroundColor: 'rgba(160,65,0,0.4)',
    borderRadius: R.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    textAlign: 'center',
    overflow: 'hidden',
  },
  submit: {
    height: 48,
    borderRadius: R.pill,
    backgroundColor: W.lowest,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 24 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.25)' },
  sso: {
    height: 48,
    borderRadius: R.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
});
