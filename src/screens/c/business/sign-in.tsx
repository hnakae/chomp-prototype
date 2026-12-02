// Business Sign In — Design C: the Design A screen, checked against the shared database.
// Already signed in as an owner on this phone? Go straight to the dashboard.
import { Redirect } from 'expo-router';
import { useState } from 'react';

import { signInBusiness, useOwnerAuth } from '@/auth/session';
import { showToast } from '@/components/toast';
import { BusinessSignInView } from '@/screens/a/business-sign-in';

export default function BusinessSignInC() {
  const { user, ready } = useOwnerAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (ready && user) return <Redirect href="/business/dashboard" />;

  return (
    <BusinessSignInView
      busy={busy}
      error={error}
      onSignIn={async (email, password) => {
        setBusy(true);
        setError(null);
        try {
          const owner = await signInBusiness(email, password);
          showToast(`Signed in to ${owner.name}`, '🏪');
          // The Redirect above takes over once the owner session is set.
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
          setBusy(false);
        }
      }}
    />
  );
}
