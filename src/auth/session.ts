import { useSyncExternalStore } from 'react';

import { notifyDbChanged } from '@/db/client';
import { clearSession, getSessionUser, getUser, saveSession, verifyCredentials, type User } from '@/db/queries';
import { DEMO_USER } from '@/db/seed';

type AuthState = { ready: boolean; user: User | null };

let state: AuthState = { ready: false, user: null };
const listeners = new Set<() => void>();

function set(next: AuthState) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The signed-in diner (Design C). `ready` is false until the saved session has been read. */
export function useAuth() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

let started = false;

/** Restores the session saved in the on-device database. Safe to call more than once. */
export async function initAuth() {
  if (started) return;
  started = true;
  try {
    set({ ready: true, user: await getSessionUser() });
  } catch (error) {
    console.warn('[auth] could not restore session', error);
    set({ ready: true, user: null });
  }
}

export async function signIn(email: string, password: string) {
  if (!email.trim() || !password) throw new Error('Enter your email and password.');
  const user = await verifyCredentials(email, password);
  if (!user) throw new Error('That email and password don’t match an account.');
  await saveSession(user.id);
  set({ ready: true, user });
  notifyDbChanged();
  return user;
}

/** Apple / Google buttons are mocked for the demo: they sign in as the demo diner. */
export async function signInWithProvider() {
  const user = await getUser(DEMO_USER.id);
  if (!user) throw new Error('Demo account missing — reset the app data.');
  await saveSession(user.id);
  set({ ready: true, user });
  notifyDbChanged();
  return user;
}

export async function signOut() {
  await clearSession();
  set({ ready: true, user: null });
  notifyDbChanged();
}
