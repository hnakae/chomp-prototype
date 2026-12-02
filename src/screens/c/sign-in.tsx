// User Sign In — Design C: the Design A screen, checking credentials against the on-device DB.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { signIn, signInWithProvider } from '@/auth/session';
import { showToast } from '@/components/toast';
import { UserSignInView } from '@/screens/a/sign-in';

export default function SignInC() {
  // returnTo=back: opened from "Get QR pass", so go back there instead of to the feed.
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finish = (name: string) => {
    showToast(`Welcome back, ${name.split(' ')[0]}!`, '🥑');
    if (returnTo === 'back' && router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const run = async (attempt: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await attempt();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <UserSignInView
      busy={busy}
      error={error}
      onSignIn={(email, password) =>
        run(async () => {
          const user = await signIn(email, password);
          finish(user.name);
        })
      }
      onSocial={() =>
        run(async () => {
          const user = await signInWithProvider();
          finish(user.name);
        })
      }
    />
  );
}
