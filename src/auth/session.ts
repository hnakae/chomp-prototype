// Who is signed in on this phone: one Supabase Auth account at a time, a diner or a business
// owner. The session is a signed token that Supabase keeps on the phone and renews by itself.
// Every database request carries it, so the database knows who is calling and the app never
// sends user ids. The account's profile (name, role, restaurant) is cached on the phone too, so
// the app opens signed in straight away, even offline.
import type { AuthChangeEvent, AuthError, Session } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';

import { notifyDbChanged } from '@/db/client';
import {
  createBusiness,
  deleteMyAccount,
  getMyProfile,
  setMyAvatar,
  type NewBusiness,
  type Role,
  type User,
} from '@/db/queries';
import { pickProfilePhoto, removeProfilePhotos, uploadProfilePhoto } from '@/lib/avatar';
import { supabase, supabaseConfigured } from '@/lib/supabase';

type AuthState = { ready: boolean; user: User | null };

const PROFILE_KEY = 'chomp.profile';
const MIN_PASSWORD = 6;

let account: User | null = null;
let ready = false;
// Per-role views of the one account, rebuilt on every change so React sees new snapshots.
let dinerState: AuthState = { ready: false, user: null };
let ownerState: AuthState = { ready: false, user: null };
const listeners = new Set<() => void>();

function publish() {
  dinerState = { ready, user: account?.role === 'diner' ? account : null };
  ownerState = { ready, user: account?.role === 'owner' ? account : null };
  listeners.forEach((l) => l());
}

function setAccount(user: User | null) {
  account = user;
  try {
    if (user) globalThis.localStorage?.setItem(PROFILE_KEY, JSON.stringify(user));
    else globalThis.localStorage?.removeItem(PROFILE_KEY);
  } catch {
    // storage unavailable: the app just won't open signed in offline
  }
  publish();
}

function cachedProfile(): User | null {
  try {
    const raw = globalThis.localStorage?.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The signed-in diner (null when signed out or signed in as a business). */
export function useAuth() {
  return useSyncExternalStore(subscribe, () => dinerState, () => dinerState);
}

/** The signed-in business owner. `user.restaurant_id` is the restaurant they run. */
export function useOwnerAuth() {
  return useSyncExternalStore(subscribe, () => ownerState, () => ownerState);
}

/** Current account outside React (live-update handlers). */
export const currentDiner = () => dinerState.user;
export const currentOwner = () => ownerState.user;

// --- Keeping the profile in step with the session -------------------------------------------

let loading: Promise<User | null> | null = null;

/** Loads the signed-in account's profile from the database. */
function loadAccount(): Promise<User | null> {
  loading ??= getMyProfile()
    .then((user) => {
      setAccount(user);
      return user;
    })
    .finally(() => {
      loading = null;
    });
  return loading;
}

async function sync(event: AuthChangeEvent, session: Session | null) {
  if (!session) {
    ready = true;
    const wasSignedIn = account !== null;
    setAccount(null);
    if (wasSignedIn) notifyDbChanged();
    return;
  }
  // Opening the app: show the cached profile right away, then refresh it.
  if (!ready) {
    const cached = cachedProfile();
    ready = true;
    if (cached?.id === session.user.id) setAccount(cached);
    else publish();
  }
  // A renewed token doesn't change who is signed in.
  if (event === 'TOKEN_REFRESHED' && account?.id === session.user.id) return;
  try {
    await loadAccount();
  } catch (error) {
    console.warn('[auth] could not load the profile:', (error as Error).message);
  }
}

let started = false;

/** Restores this phone's session and follows sign-ins, sign-outs and renewals. */
export function initAuth() {
  if (started) return;
  started = true;
  try {
    // Sessions from before real sign-in (a saved user record) are no longer valid.
    globalThis.localStorage?.removeItem('chomp.session.diner');
    globalThis.localStorage?.removeItem('chomp.session.owner');
  } catch {
    // nothing to clean up
  }
  if (!supabaseConfigured) {
    ready = true;
    publish();
    return;
  }
  supabase.auth.onAuthStateChange((event, session) => {
    // Supabase advises against awaiting its own calls inside this callback.
    setTimeout(() => void sync(event, session), 0);
  });
}

// --- Errors ---------------------------------------------------------------------------------

/** Sign-in found an account whose email isn't confirmed yet: ask for the emailed code. */
export class EmailNotConfirmed extends Error {
  constructor(readonly email: string) {
    super('Confirm your email first. We sent you a 6-digit code.');
  }
}

function friendly(error: AuthError, role: Role = 'diner'): Error {
  switch (error.code) {
    case 'invalid_credentials':
      return new Error(
        role === 'owner'
          ? 'That email and password don’t match a business account.'
          : 'That email and password don’t match an account.',
      );
    case 'user_already_exists':
    case 'email_exists':
      return new Error('An account with that email already exists. Sign in instead.');
    case 'weak_password':
      return new Error(`Use a password with at least ${MIN_PASSWORD} characters.`);
    case 'email_address_invalid':
    case 'validation_failed':
      return new Error('Enter a valid email address.');
    case 'otp_expired':
      return new Error('That code is wrong or has expired. Check the latest email or send a new code.');
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return new Error('Too many tries. Wait a minute and try again.');
    case 'signup_disabled':
      return new Error('New accounts are paused right now. Try again later.');
    default:
      return new Error(error.message || 'Something went wrong. Try again.');
  }
}

function checkEmailAndPassword(email: string, password: string) {
  if (!email.trim() || !password) throw new Error('Enter your email and password.');
}

function checkNewPassword(password: string) {
  if (password.length < MIN_PASSWORD) throw new Error(`Use a password with at least ${MIN_PASSWORD} characters.`);
}

// --- Signing in and out ---------------------------------------------------------------------

async function signInAs(role: Role, email: string, password: string) {
  checkEmailAndPassword(email, password);
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    if (error.code === 'email_not_confirmed') throw new EmailNotConfirmed(email.trim());
    throw friendly(error, role);
  }
  const user = await loadAccount();
  if (!user || user.role !== role) {
    await supabase.auth.signOut({ scope: 'local' });
    throw new Error(
      !user
        ? 'This account couldn’t be loaded. Try again.'
        : role === 'owner'
          ? 'That’s a diner account. Sign in on the diner side.'
          : 'That’s a business account. Use Business sign in.',
    );
  }
  notifyDbChanged();
  return user;
}

export const signIn = (email: string, password: string) => signInAs('diner', email, password);
export const signInBusiness = (email: string, password: string) => signInAs('owner', email, password);

/** Ends this phone's session (on the server too). One account per phone, so this covers both apps. */
export async function signOut() {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) console.warn('[auth] sign out:', error.message);
  setAccount(null);
  notifyDbChanged();
}

export const signOutBusiness = signOut;

/** Re-reads the account, e.g. after Reset demo data (which removes accounts made by sign-up). */
export async function refreshAccount() {
  if (!account) return null;
  try {
    const user = await loadAccount();
    if (!user) await signOut(); // the account is gone
    return user;
  } catch {
    return account; // offline: keep what we have
  }
}

// --- New accounts ---------------------------------------------------------------------------

export type SignUpResult = 'signed-in' | 'confirm';

/**
 * With email confirmation on, signing up with an email that already has an account "succeeds"
 * without sending anything (so strangers can't probe which emails exist); the returned user has
 * no identities.
 */
const alreadyRegistered = (user: { identities?: unknown[] } | null) => !!user && user.identities?.length === 0;

/**
 * Diner sign-up. Returns 'confirm' when the database wants the email confirmed first (an emailed
 * 6-digit code; see confirmEmail). chomp-demo skips confirmation, so sign-up signs in at once.
 */
export async function signUpDiner(input: { name: string; email: string; password: string }): Promise<SignUpResult> {
  const name = input.name.trim();
  if (!name) throw new Error('Add your name.');
  checkEmailAndPassword(input.email, input.password);
  checkNewPassword(input.password);
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: { data: { name, role: 'diner' } },
  });
  if (error) throw friendly(error);
  if (alreadyRegistered(data.user)) throw new Error('An account with that email already exists. Sign in instead.');
  if (!data.session) return 'confirm';
  await loadAccount();
  notifyDbChanged();
  return 'signed-in';
}

/**
 * Business sign-up ("Launch My Page!"): creates the owner's login, then their restaurant. When
 * the email must be confirmed first, returns 'confirm'; call launchBusiness after confirmEmail.
 */
export async function createBusinessAccount(
  login: { email: string; password: string },
  business: NewBusiness,
): Promise<SignUpResult> {
  checkEmailAndPassword(login.email, login.password);
  checkNewPassword(login.password);
  const { data, error } = await supabase.auth.signUp({
    email: login.email.trim(),
    password: login.password,
    options: { data: { name: business.name.trim(), role: 'owner' } },
  });
  if (error) throw friendly(error, 'owner');
  if (alreadyRegistered(data.user)) throw new Error('An account with that email already exists. Use a different email.');
  if (!data.session) return 'confirm';
  await launchBusiness(business);
  return 'signed-in';
}

/** Creates the signed-in owner's restaurant (business sign-up, after the login exists). */
export async function launchBusiness(business: NewBusiness) {
  await createBusiness(business);
  const user = await loadAccount();
  notifyDbChanged();
  return user;
}

/** Confirms a new account's email with the 6-digit code and signs it in. */
export async function confirmEmail(email: string, code: string) {
  if (!/^\d{6}$/.test(code.trim())) throw new Error('Enter the 6-digit code from the email.');
  const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
  if (error) throw friendly(error);
  const user = await loadAccount();
  notifyDbChanged();
  return user;
}

/** Sends a new confirmation code. */
export async function resendEmailCode(email: string) {
  const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
  if (error) throw friendly(error);
}

// --- Forgot password ------------------------------------------------------------------------

/** Emails a 6-digit code for choosing a new password. Says nothing about whether the account exists. */
export async function requestPasswordReset(email: string) {
  if (!email.trim()) throw new Error('Enter your email.');
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
  if (error) throw friendly(error);
}

/** Checks the emailed code, sets the new password and signs in. */
export async function resetPassword(email: string, code: string, newPassword: string) {
  if (!/^\d{6}$/.test(code.trim())) throw new Error('Enter the 6-digit code from the email.');
  checkNewPassword(newPassword);
  const verified = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'recovery' });
  if (verified.error) throw friendly(verified.error);
  const updated = await supabase.auth.updateUser({ password: newPassword });
  if (updated.error) throw friendly(updated.error);
  const user = await loadAccount();
  notifyDbChanged();
  return user;
}

// --- Profile photo --------------------------------------------------------------------------

/**
 * Lets the signed-in person pick a profile photo from their library and saves it to their
 * account. Returns false when they cancel the picker.
 */
export async function changeProfilePhoto() {
  if (!account) throw new Error('Sign in first.');
  const userId = account.id;
  const photo = await pickProfilePhoto();
  if (!photo) return false;
  const path = await uploadProfilePhoto(userId, photo);
  setAccount(await setMyAvatar(path));
  // Tidy up earlier uploads; a failure here doesn't matter.
  removeProfilePhotos(userId, path).catch(() => undefined);
  return true;
}

// --- Deleting an account --------------------------------------------------------------------

/** Deletes the signed-in account with its passes and ratings (an owner's business page too). */
export async function deleteAccount() {
  // Stored photos go first: they can only be removed while the account still exists.
  if (account) await removeProfilePhotos(account.id).catch(() => undefined);
  await deleteMyAccount();
  // The session died with the account; this just clears it from the phone.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
  setAccount(null);
  notifyDbChanged();
}
