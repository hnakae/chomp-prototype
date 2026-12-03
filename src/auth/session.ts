// Who is signed in on THIS phone (Design C). The diner and the business owner are separate
// slots, so one phone can switch roles without retyping passwords (handy for rehearsing solo).
// Each slot is cached in localStorage and refreshed from the shared database on launch.
import { useSyncExternalStore } from 'react';

import { notifyDbChanged } from '@/db/client';
import { getUser, verifyCredentials, type Role, type User } from '@/db/queries';
import { DEMO_USER } from '@/db/seed';
import '@/lib/local-storage'; // installs localStorage on native

type AuthState = { ready: boolean; user: User | null };

const KEYS: Record<Role, string> = { diner: 'chomp.session.diner', owner: 'chomp.session.owner' };
const states: Record<Role, AuthState> = {
  diner: { ready: false, user: null },
  owner: { ready: false, user: null },
};
const listeners = new Set<() => void>();

function set(role: Role, user: User | null, ready = true) {
  states[role] = { ready, user };
  try {
    if (user) globalThis.localStorage?.setItem(KEYS[role], JSON.stringify(user));
    else globalThis.localStorage?.removeItem(KEYS[role]);
  } catch {
    // storage unavailable: the session just won't survive a restart
  }
  listeners.forEach((l) => l());
}

function cached(role: Role): User | null {
  try {
    const raw = globalThis.localStorage?.getItem(KEYS[role]);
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

/** The signed-in diner. `ready` is false until the saved session has been read. */
export function useAuth() {
  return useSyncExternalStore(subscribe, () => states.diner, () => states.diner);
}

/** The signed-in business owner. `user.restaurant_id` is the restaurant they run. */
export function useOwnerAuth() {
  return useSyncExternalStore(subscribe, () => states.owner, () => states.owner);
}

/** Current sessions outside React (live-update handlers). */
export const currentDiner = () => states.diner.user;
export const currentOwner = () => states.owner.user;

let started = false;

/** Restores both sessions: cached first (instant, works offline), then refreshed. */
export async function initAuth() {
  if (started) return;
  started = true;
  for (const role of ['diner', 'owner'] as const) {
    const user = cached(role);
    states[role] = { ready: true, user };
    if (!user) continue;
    getUser(user.id).then(
      // null means the account is gone (e.g. a signed-up business removed by Reset demo data).
      (fresh) => set(role, fresh && fresh.role === role ? fresh : null),
      (error: Error) => console.warn(`[auth] could not refresh ${role} session:`, error.message),
    );
  }
  listeners.forEach((l) => l());
}

async function signInAs(role: Role, email: string, password: string) {
  if (!email.trim() || !password) throw new Error('Enter your email and password.');
  const user = await verifyCredentials(email, password, role);
  if (!user) {
    throw new Error(
      role === 'owner'
        ? 'That email and password don’t match a business account.'
        : 'That email and password don’t match an account.',
    );
  }
  set(role, user);
  notifyDbChanged();
  return user;
}

export const signIn = (email: string, password: string) => signInAs('diner', email, password);
export const signInBusiness = (email: string, password: string) => signInAs('owner', email, password);

/** Apple / Google buttons are mocked for the demo: they sign in as the demo diner. */
export async function signInWithProvider() {
  const user = await getUser(DEMO_USER.id);
  if (!user) throw new Error('Demo account missing. Re-run supabase/seed.sql.');
  set('diner', user);
  notifyDbChanged();
  return user;
}

/** Signs in the owner of a business that was just created through sign-up. */
export function startOwnerSession(user: User) {
  set('owner', user);
  notifyDbChanged();
}

export async function signOut() {
  set('diner', null);
  notifyDbChanged();
}

export async function signOutBusiness() {
  set('owner', null);
  notifyDbChanged();
}
