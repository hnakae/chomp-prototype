// Business Sign In — Design C: the Design A screen with real Supabase Auth sign-in.
// Already signed in as an owner on this phone? Go straight to the dashboard (or, if the page was
// never launched, back to business sign-up to finish it).
import { Redirect, router } from 'expo-router';
import { useState } from 'react';

import { EmailNotConfirmed, resendEmailCode, signInBusiness, useOwnerAuth } from '@/auth/session';
import { showToast } from '@/components/toast';
import { BusinessSignInView } from '@/screens/a/business-sign-in';

export default function BusinessSignInC() {
  const { user, ready } = useOwnerAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (ready && user) return <Redirect href={user.restaurant_id ? '/business/dashboard' : '/business/signup/details'} />;

  return (
    <BusinessSignInView
      busy={busy}
      error={error}
      onForgot={() => router.push({ pathname: '/forgot-password', params: { tone: 'business' } })}
      onSignIn={async (email, password) => {
        setBusy(true);
        setError(null);
        try {
          const owner = await signInBusiness(email, password);
          showToast(owner.restaurant_id ? `Signed in to ${owner.name}` : 'Signed in. Finish your business page.', '🏪');
          // The Redirect above takes over once the owner session is set.
        } catch (e) {
          if (e instanceof EmailNotConfirmed) {
            await resendEmailCode(e.email).catch(() => undefined);
            router.push({ pathname: '/verify-email', params: { email: e.email, next: 'business' } });
          } else {
            setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
          }
          setBusy(false);
        }
      }}
    />
  );
}
