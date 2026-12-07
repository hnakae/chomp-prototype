// The business sign-up form, kept across its 4 steps (Design C). Saved to the shared
// database only when the owner taps "Launch My Page!".
import { useSyncExternalStore } from 'react';

import { COVER_PHOTOS, dishPhoto } from '@/db/seed';
import type { NewBusiness } from '@/db/queries';

/** Monday-first, like the hours step. `day` uses the database numbering (0 = Sunday). */
export const WEEK = [
  { day: 1, short: 'Mon' },
  { day: 2, short: 'Tue' },
  { day: 3, short: 'Wed' },
  { day: 4, short: 'Thu' },
  { day: 5, short: 'Fri' },
  { day: 6, short: 'Sat' },
  { day: 0, short: 'Sun' },
] as const;

export type DraftDay = { day: number; open: boolean; open_min: number; close_min: number };
export type DraftDish = { key: number; name: string; description: string; price: string };

export type Draft = {
  name: string;
  cuisine: string;
  emoji: string;
  description: string;
  address: string;
  phone: string;
  website: string;
  email: string;
  password: string;
  image: string | null;
  hours: DraftDay[];
  dishes: DraftDish[];
};

let nextDishKey = 1;
export const emptyDish = (): DraftDish => ({ key: nextDishKey++, name: '', description: '', price: '' });

const initial = (): Draft => ({
  name: '',
  cuisine: '',
  emoji: '🍽️',
  description: '',
  address: '',
  phone: '',
  website: '',
  email: '',
  password: '',
  image: null,
  hours: WEEK.map(({ day }) => ({ day, open: true, open_min: 11 * 60, close_min: 21 * 60 })),
  dishes: [emptyDish(), emptyDish()],
});

let draft: Draft = initial();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useDraft() {
  return useSyncExternalStore(subscribe, () => draft, () => draft);
}

export function updateDraft(patch: Partial<Draft> | ((d: Draft) => Partial<Draft>)) {
  draft = { ...draft, ...(typeof patch === 'function' ? patch(draft) : patch) };
  listeners.forEach((l) => l());
}

export function resetDraft() {
  draft = initial();
  listeners.forEach((l) => l());
}

/** Default cover for a cuisine (the owner can pick another on step 2). */
export function defaultCover(cuisine: string) {
  const match = COVER_PHOTOS.find((p) => p.label === cuisine || (cuisine === 'Mexican' && p.label === 'Tacos'));
  return (match ?? COVER_PHOTOS[COVER_PHOTOS.length - 1]).uri;
}

/** "$4.50", "4.5", "4" -> cents; anything unreadable -> 0. */
export function parsePrice(text: string) {
  const value = Number.parseFloat(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(value) ? Math.round(value * 100) : 0;
}

/**
 * Problems that block step 1, in the order the fields appear. `hasLogin`: an owner is already
 * signed in without a page yet (they confirmed their email, then reopened the app), so the login
 * fields are skipped.
 */
export function detailsProblems(d: Draft, hasLogin = false) {
  const problems: string[] = [];
  if (!d.name.trim()) problems.push('Add your business name.');
  if (!d.cuisine) problems.push('Pick a cuisine type.');
  if (!d.address.trim()) problems.push('Add your address so diners can find you.');
  if (!hasLogin && !/^\S+@\S+\.\S+$/.test(d.email.trim())) problems.push('Add a valid email for your login.');
  if (!hasLogin && d.password.length < 6) problems.push('Use a password with at least 6 characters.');
  return problems;
}

/** The draft as the database expects it. `withMenu: false` is "Skip — add menu later". */
export function toNewBusiness(d: Draft, withMenu: boolean): NewBusiness {
  return {
    name: d.name.trim(),
    cuisine: d.cuisine,
    emoji: d.emoji,
    description: d.description.trim(),
    address: d.address.trim(),
    phone: d.phone.trim(),
    website: d.website.trim(),
    image: d.image ?? defaultCover(d.cuisine),
    hours: d.hours.filter((h) => h.open).map(({ day, open_min, close_min }) => ({ day, open_min, close_min })),
    dishes: withMenu
      ? d.dishes
          .filter((x) => x.name.trim())
          .map((x) => ({
            name: x.name.trim(),
            description: x.description.trim(),
            price_cents: parsePrice(x.price),
            image: dishPhoto(x.name),
          }))
      : [],
  };
}
