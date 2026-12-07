// User Sign In — Design C: the Design A screen with real Supabase Auth sign-in. Apple/Google are
// hidden until real social sign-in exists (it needs a development build).
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { EmailNotConfirmed, resendEmailCode, signIn } from '@/auth/session';
import { showToast } from '@/components/toast';
import { UserSignInView } from '@/screens/a/sign-in';

import { landOn } from './verify-email';

export default function SignInC() {
  // returnTo=back: opened from "Get QR pass", so go back there instead of to the feed.
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSignIn = async (email: string, password: string) => {
    setBusy(true);
    setError(null);
    try {
      const user = await signIn(email, password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`, '🥑');
      if (returnTo === 'back' && router.canGoBack()) router.back();
      else landOn('/home');
    } catch (e) {
      if (e instanceof EmailNotConfirmed) {
        // The first code may have expired: send a fresh one, then ask for it. `sheet` makes the
        // screens this sheet opens open as sheets too (see sheetFromSignIn in the root layout).
        await resendEmailCode(e.email).catch(() => undefined);
        router.push({ pathname: '/verify-email', params: { email: e.email, next: 'home', sheet: '1' } });
      } else {
        setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <UserSignInView
      busy={busy}
      error={error}
      hideSocial
      onSocial={() => undefined}
      onForgot={() => router.push({ pathname: '/forgot-password', params: { sheet: '1' } })}
      onSignIn={onSignIn}
    />
  );
}
