// Create Account — Design C: diner sign-up (name, email, password) in the Design A style.
// Where email confirmation is on, it continues to the 6-digit code screen.
import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import type { TextInput } from 'react-native';

import { signUpDiner } from '@/auth/session';
import { GmailKeyAboveKeyboard, GmailKeyUnderField } from '@/components/gmail-key';
import { showToast } from '@/components/toast';

import { AuthButton, AuthError, AuthField, AuthLink, AuthNote, AuthShell } from './auth-parts';
import { landOn } from './verify-email';

export default function CreateAccountC() {
  // sheet=1: opened from the sign-in sheet, so this screen is a sheet over it.
  const { sheet } = useLocalSearchParams<{ sheet?: string }>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  // The "@gmail.com" key: finish the address, then go straight to the password.
  const pickGmail = (full: string) => {
    setEmail(full);
    passwordRef.current?.focus();
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await signUpDiner({ name, email, password });
      if (result === 'confirm') {
        router.push({ pathname: '/verify-email', params: { email: email.trim(), next: 'home', ...(sheet ? { sheet } : {}) } });
      } else {
        showToast(`Welcome to Chomp, ${name.trim().split(' ')[0]}!`, '🥑');
        landOn('/home');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      tone="diner"
      icon="🥑"
      title="Join Chomp"
      subtitle="Save QR passes for the dishes you want, and rate everything you order."
      overlay={<GmailKeyAboveKeyboard email={email} visible={emailFocused} onPick={pickGmail} />}
      footer={
        <>
          <AuthNote tone="diner">Already have an account?</AuthNote>
          {/* Over the sign-in sheet, going back shows it again. */}
          <AuthLink tone="diner" label="Sign in →" onPress={() => (sheet ? router.back() : router.replace('/sign-in'))} />
          <AuthNote tone="diner">Own a restaurant or food truck?</AuthNote>
          <AuthLink
            tone="diner"
            label="Create a free business page →"
            onPress={() => {
              // Business sign-up is a normal page: close the sheets first, or it opens behind them.
              if (sheet && router.canDismiss()) router.dismissAll();
              router.push('/business/signup/details');
            }}
          />
        </>
      }>
      <AuthField tone="diner" placeholder="Your name" autoComplete="name" textContentType="name" value={name} onChangeText={setName} />
      <AuthField
        tone="diner"
        placeholder="Email address"
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        onFocus={() => setEmailFocused(true)}
        onBlur={() => setEmailFocused(false)}
      />
      <GmailKeyUnderField email={email} visible={emailFocused} onPick={pickGmail} />
      <AuthField
        ref={passwordRef}
        tone="diner"
        placeholder="Password (at least 6 characters)"
        autoComplete="new-password"
        textContentType="newPassword"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
      />
      <AuthError tone="diner" message={error} />
      <AuthButton tone="diner" label="Create Account" busyLabel="Creating your account…" busy={busy} onPress={submit} />
    </AuthShell>
  );
}
