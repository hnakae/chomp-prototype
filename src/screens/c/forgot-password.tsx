// Forgot Password — Design C: email -> 6-digit code -> new password, all on one screen. A correct
// code signs the account in with the new password.
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Keyboard } from 'react-native';

import { requestPasswordReset, resetPassword } from '@/auth/session';
import { GmailKeyAboveKeyboard, GmailKeyUnderField } from '@/components/gmail-key';
import { showToast } from '@/components/toast';

import { AuthButton, AuthError, AuthField, AuthLink, AuthNote, AuthShell, CodeField, type AuthTone } from './auth-parts';
import { landAfterSignIn } from './verify-email';

export default function ForgotPasswordC() {
  const params = useLocalSearchParams<{ tone?: AuthTone }>();
  const tone: AuthTone = params.tone === 'business' ? 'business' : 'diner';

  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);

  // The "@gmail.com" key: finish the address and close the keyboard, so Send Code is in view.
  // (It doesn't send by itself: the person checks the address first.)
  const pickGmail = (full: string) => {
    setEmail(full);
    Keyboard.dismiss();
  };

  const attempt = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    attempt(async () => {
      await requestPasswordReset(email);
      setStep('code');
    });

  const save = () =>
    attempt(async () => {
      const user = await resetPassword(email, code, password);
      showToast('Password updated. You’re signed in.', '🔑');
      landAfterSignIn(user);
    });

  if (step === 'email') {
    return (
      <AuthShell
        tone={tone}
        icon="🔑"
        title="Reset your password"
        subtitle="We’ll email you a 6-digit code to choose a new password."
        overlay={<GmailKeyAboveKeyboard email={email} visible={emailFocused} onPick={pickGmail} />}>
        <AuthField
          tone={tone}
          placeholder="Email address"
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={sendCode}
          onFocus={() => setEmailFocused(true)}
          onBlur={() => setEmailFocused(false)}
        />
        <GmailKeyUnderField email={email} visible={emailFocused} onPick={pickGmail} />
        <AuthError tone={tone} message={error} />
        <AuthButton tone={tone} label="Send Code" busyLabel="Sending…" busy={busy} onPress={sendCode} />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      tone={tone}
      icon="🔑"
      title="Choose a new password"
      subtitle={`If ${email.trim()} has a Chomp account, we sent it a 6-digit code.`}
      footer={
        <>
          <AuthNote tone={tone}>No email? Check your spam folder, or</AuthNote>
          <AuthLink tone={tone} label="Use a different email" onPress={() => setStep('email')} />
        </>
      }>
      <CodeField tone={tone} value={code} onChangeText={setCode} />
      <AuthField
        tone={tone}
        placeholder="New password (at least 6 characters)"
        autoComplete="new-password"
        textContentType="newPassword"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={save}
      />
      <AuthError tone={tone} message={error} />
      <AuthButton tone={tone} label="Save New Password" busyLabel="Saving…" busy={busy} onPress={save} />
    </AuthShell>
  );
}
