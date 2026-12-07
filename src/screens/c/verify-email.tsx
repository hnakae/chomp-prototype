// Confirm Email — Design C: the 6-digit code from the sign-up email confirms the account and
// signs it in. `next` says where to go after: the diner feed, or launching the business page
// that was waiting on the confirmation.
import { type Href, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { confirmEmail, launchBusiness, resendEmailCode } from '@/auth/session';
import { showToast } from '@/components/toast';
import type { User } from '@/db/queries';

import { AuthButton, AuthError, AuthLink, AuthNote, AuthShell, CodeField } from './auth-parts';
import { resetDraft, toNewBusiness, useDraft } from './business/signup-draft';

type Next = 'home' | 'business' | 'launch' | 'launch-no-menu';

/** Where an account lands after signing in: diners on the feed, owners on their dashboard. */
export function landAfterSignIn(user: User | null) {
  if (user?.role === 'owner') landOn(user.restaurant_id ? '/business/dashboard' : '/business/signup/details');
  else landOn('/home');
}

/**
 * Signed in: closes every screen of the sign-in flow first, sheets included, then opens `href`.
 * Replacing only the top screen would open the app as one more sheet over the sign-in sheet.
 */
export function landOn(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

export default function VerifyEmailC() {
  const params = useLocalSearchParams<{ email: string; next?: Next }>();
  const email = params.email ?? '';
  const next: Next = params.next ?? 'home';
  const tone = next === 'home' ? 'diner' : 'business';
  const draft = useDraft();

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      const user = await confirmEmail(email, code);
      if ((next === 'launch' || next === 'launch-no-menu') && draft.name.trim()) {
        await launchBusiness(toNewBusiness(draft, next === 'launch'));
        showToast(`${draft.name.trim()} is live on Chomp!`, '🎉');
        resetDraft();
        landOn('/business/dashboard');
        return;
      }
      // A new diner picks a profile photo next (optional); that screen says welcome.
      if (user?.role === 'diner' && !user.avatar) {
        showToast('Email confirmed', '✅');
        landOn('/add-photo');
        return;
      }
      showToast(user ? `Welcome to Chomp, ${user.name.split(' ')[0] || 'friend'}!` : 'Email confirmed', '✅');
      landAfterSignIn(user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      await resendEmailCode(email);
      setCooldown(60);
      showToast('New code sent', '✉️');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send a new code. Try again.');
    }
  };

  return (
    <AuthShell
      tone={tone}
      icon="✉️"
      title="Check your email"
      subtitle={`Enter the 6-digit code we sent to ${email || 'your email'}.`}
      footer={
        <>
          <AuthNote tone={tone}>No email? Check your spam folder.</AuthNote>
          <AuthLink
            tone={tone}
            label={cooldown > 0 ? `Send a new code in ${cooldown}s` : 'Send a new code'}
            disabled={cooldown > 0}
            onPress={resend}
          />
        </>
      }>
      <CodeField tone={tone} value={code} onChangeText={setCode} onSubmitEditing={confirm} />
      <AuthError tone={tone} message={error} />
      <AuthButton tone={tone} label="Confirm" busyLabel="Checking…" busy={busy} onPress={confirm} />
    </AuthShell>
  );
}
