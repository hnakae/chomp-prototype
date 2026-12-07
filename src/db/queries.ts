// Every read and write the app makes. Almost all call a database function defined in
// supabase/migrations (dish search and the Your Library dish lists read tables directly), so the
// diner phone and the business phone share the same data. Dish playlists themselves are saved on
// the phone (src/lib/playlists.ts).
//
// None of these take the signed-in person's id: the database reads who is calling from the
// session token (see src/auth/session.ts), so a phone can only act as its own account.
import { supabase, supabaseConfigured } from '@/lib/supabase';

import { notifyDbChanged, rpc } from './client';

// --- Types ---------------------------------------------------------------------------------
export type Role = 'diner' | 'owner';

export type User = {
  id: string;
  email: string;
  name: string;
  handle: string;
  city: string;
  /** A stored photo's path or a full image URL; show it with avatarUrl() (src/lib/avatar.ts). */
  avatar: string | null;
  role: Role;
  /** The restaurant an owner runs (null for diners). */
  restaurant_id: string | null;
};

export type HoursRow = { restaurant_id: string; day: number; open_min: number; close_min: number };

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  emoji: string;
  price: string;
  area: string;
  address: string;
  phone: string;
  website: string;
  distance: string;
  followers: number;
  image: string;
  blurb: string;
};

/** A restaurant plus its best-rated dish (used by the feed and place search). */
export type RestaurantSummary = Restaurant & {
  top_dish: string | null;
  top_rating: number | null;
  hours: HoursRow[];
  /** Created through business sign-up during the demo. */
  is_new: boolean;
};

export type Dish = {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price_cents: number;
  image: string | null;
  avg_rating: number;
  rating_count: number;
  /** The signed-in diner's latest rating for this dish, if any. */
  my_rating: number | null;
  /** 1 if the signed-in diner already has an active QR pass for this dish. */
  has_pass: number;
};

/** One row in "this dish at every restaurant" results. */
export type DishAtRestaurant = Dish & {
  restaurant_name: string;
  restaurant_image: string;
  area: string;
  address: string;
  distance: string;
  emoji: string;
  hours: HoursRow[];
};

export type DishSuggestion = { name: string; spots: number; best: number };

/** One row in dish search: a single dish at a single restaurant. */
export type DishItem = {
  id: string;
  name: string;
  restaurant_id: string;
  restaurant_name: string;
  emoji: string;
  /** The dish photo, or the restaurant's photo when the dish has none. */
  image: string | null;
  avg_rating: number;
  rating_count: number;
};

/** A dish the signed-in diner has rated, with their latest rating. */
export type RatedDish = DishItem & { my_rating: number; rated_at: string };

export type PassStatus = 'active' | 'verified' | 'reviewed';
export type Pass = {
  id: string;
  code: string;
  status: PassStatus;
  order_id: string | null;
  created_at: string;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_emoji: string;
  address: string;
  dish_id: string;
  dish_name: string;
  user_id: string;
  user_name: string;
  verified_at: string | null;
  /** Items the restaurant verified on this pass (0 until verified). */
  item_count: number;
  /** Items rated for this pass's order (0 until reviewed). */
  rated_count: number;
};

export type OrderItem = {
  dish_id: string;
  name: string;
  description: string;
  price_cents: number;
  image: string | null;
  rating: number | null;
  comment: string | null;
};

export type Order = {
  id: string;
  pass_id: string;
  user_id: string;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_emoji: string;
  verified_at: string;
  items: OrderItem[];
};

export type MyReview = {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  dish_name: string;
  restaurant_id: string;
  restaurant_name: string;
};

/** A dish with its live rating and its rank among every Salem spot serving that dish. */
export type RankedDish = {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price_cents: number;
  image: string | null;
  avg_rating: number;
  rating_count: number;
  rank: number;
  spots: number;
  /** Ratings saved through Chomp (on top of the seeded starting ratings). */
  new_ratings: number;
};

export type RecentRating = {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  dish_id: string;
  dish_name: string;
  user_name: string;
};

export type BusinessDashboard = {
  restaurant: RestaurantSummary;
  stats: {
    avg_rating: number;
    rating_count: number;
    dish_count: number;
    verified_visits: number;
    waiting: number;
    new_ratings: number;
  };
  waiting: Pass[];
  recent: RecentRating[];
  top_dishes: RankedDish[];
};

export type NewBusiness = {
  name: string;
  cuisine: string;
  emoji: string;
  description: string;
  address: string;
  phone: string;
  website: string;
  image: string;
  hours: { day: number; open_min: number; close_min: number }[];
  dishes: { name: string; description: string; price_cents: number; image: string | null }[];
};

// --- Search & browse -----------------------------------------------------------------------

/** Autocomplete for dish search: distinct menu item names, prefix matches first. */
export function suggestDishes(query: string, limit = 8) {
  return rpc<DishSuggestion[]>('suggest_dishes', { q: query.trim(), lim: limit });
}

/**
 * Dish search: every matching dish at every restaurant that serves it, best rated first.
 * Typing "taco" matches the word anywhere in a dish name. The one read that skips a database
 * function: it reads the public `dish_stats` view and `restaurants` table, which the
 * publishable key can already read.
 */
export async function searchDishItems(query: string, limit = 30): Promise<DishItem[]> {
  if (!supabaseConfigured) throw new Error('The shared database isn’t set up yet (.env.local).');
  // Drop characters that would act as wildcards or break the filter.
  const term = query.trim().replace(/[%_*\\,()]/g, '');
  if (!term) return [];

  const { data: dishes, error } = await supabase
    .from('dish_stats')
    .select(DISH_ITEM_COLUMNS)
    .ilike('name', `%${term}%`)
    .order('avg_rating', { ascending: false })
    .order('rating_count', { ascending: false })
    .order('name')
    .limit(limit);
  if (error) throw new Error(error.message || 'Something went wrong. Try again.');
  return withRestaurants(dishes ?? []);
}

/** Dishes by id, with live ratings (for dish playlists). Reads the same public tables as dish search. */
export async function dishItemsByIds(ids: string[]): Promise<DishItem[]> {
  if (!supabaseConfigured) throw new Error('The shared database isn’t set up yet (.env.local).');
  if (!ids.length) return [];
  const { data: dishes, error } = await supabase.from('dish_stats').select(DISH_ITEM_COLUMNS).in('id', ids);
  if (error) throw new Error(error.message || 'Something went wrong. Try again.');
  return withRestaurants(dishes ?? []);
}

/**
 * Every dish the diner has rated, their highest rating first ("Rated dishes" in Your Library).
 * Reads the `reviews` table, where each diner can only read their own ratings; if they rated a
 * dish more than once, the latest rating counts.
 */
export async function listMyRatedDishes(userId: string): Promise<RatedDish[]> {
  if (!supabaseConfigured) throw new Error('The shared database isn’t set up yet (.env.local).');
  const { data: reviews, error } = await supabase
    .from('reviews')
    .select('dish_id, rating, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message || 'Something went wrong. Try again.');

  const latest = new Map<string, { rating: number; created_at: string }>();
  for (const r of reviews ?? []) {
    if (!latest.has(r.dish_id as string)) latest.set(r.dish_id as string, { rating: Number(r.rating), created_at: r.created_at as string });
  }
  const dishes = await dishItemsByIds([...latest.keys()]);
  return dishes
    .map((d) => ({ ...d, my_rating: latest.get(d.id)!.rating, rated_at: latest.get(d.id)!.created_at }))
    .sort((a, b) => b.my_rating - a.my_rating || b.rated_at.localeCompare(a.rated_at));
}

const DISH_ITEM_COLUMNS = 'id, name, restaurant_id, image, avg_rating, rating_count';

/** Adds each dish's restaurant name, emoji and photo, dropping dishes whose restaurant is gone. */
async function withRestaurants(dishes: Record<string, unknown>[]): Promise<DishItem[]> {
  if (!dishes.length) return [];
  const ids = [...new Set(dishes.map((d) => d.restaurant_id as string))];
  const { data: places, error } = await supabase.from('restaurants').select('id, name, emoji, image').in('id', ids);
  if (error) throw new Error(error.message || 'Something went wrong. Try again.');

  const byId = new Map((places ?? []).map((r) => [r.id as string, r]));
  return dishes.flatMap((d) => {
    const place = byId.get(d.restaurant_id as string);
    if (!place) return [];
    return [
      {
        id: d.id as string,
        name: d.name as string,
        restaurant_id: d.restaurant_id as string,
        restaurant_name: place.name as string,
        emoji: place.emoji as string,
        image: (d.image as string | null) || (place.image as string | null) || null,
        avg_rating: Number(d.avg_rating),
        rating_count: Number(d.rating_count),
      },
    ];
  });
}

/** Every restaurant serving the dish, best rated first. */
export function dishAcrossRestaurants(name: string) {
  return rpc<DishAtRestaurant[]>('dish_across_restaurants', { p_name: name });
}

/** Place search by restaurant name (cuisine and area also match, ranked lower). */
export function searchRestaurants(query: string) {
  return rpc<RestaurantSummary[]>('search_restaurants', { q: query.trim() });
}

/** All restaurants for the home feed: new places first, then nearest first. */
export function feedRestaurants() {
  return rpc<RestaurantSummary[]>('feed_restaurants');
}

export function restaurantDetail(id: string) {
  return rpc<{ restaurant: Restaurant; menu: Dish[]; hours: HoursRow[] } | null>('restaurant_detail', { p_id: id });
}

// --- Accounts ------------------------------------------------------------------------------

/** The signed-in account's profile (null when signed out). Sign-in itself is Supabase Auth. */
export function getMyProfile() {
  return rpc<User | null>('my_profile');
}

/**
 * Business sign-up, step 2: the owner's login exists (see createBusinessAccount in
 * src/auth/session.ts); this creates their restaurant, its hours and menu.
 */
export async function createBusiness(input: NewBusiness) {
  const result = await rpc<{ user: User; restaurant_id: string }>('create_business', { p: input });
  notifyDbChanged();
  return result;
}

/** Saves (or with null, clears) the signed-in account's profile photo: a path in the avatars bucket. */
export function setMyAvatar(path: string | null) {
  return rpc<User>('set_my_avatar', { p_path: path });
}

/** Deletes the signed-in account, its passes and ratings (and an owner's business page). */
export async function deleteMyAccount() {
  await rpc<null>('delete_my_account');
}

// --- QR passes -----------------------------------------------------------------------------

/** Saves a QR pass for a planned visit. Reuses an existing active pass for the same dish. */
export async function createPass(restaurantId: string, dishId: string) {
  const result = await rpc<{ id: string; created: boolean }>('create_pass', {
    p_restaurant: restaurantId,
    p_dish: dishId,
  });
  notifyDbChanged();
  return result;
}

/** The signed-in diner's passes. */
export function listPasses() {
  return rpc<Pass[]>('list_passes');
}

/** A pass, if the signed-in account may see it (its diner, or the restaurant's owner). */
export function getPass(id: string) {
  return rpc<Pass | null>('get_pass', { p_id: id });
}

/** Looks up a pass from what a scanner read: the QR's chompproto://pass/<id> link or a typed code. */
export function findPass(scanned: string) {
  const id = scanned.trim().match(/pass\/([0-9a-f-]{36})/i)?.[1];
  return id ? getPass(id) : rpc<Pass | null>('find_pass', { p_code: scanned });
}

/**
 * The restaurant's side of a scan: record which menu items were bought on this pass. Only the
 * signed-in owner of the pass's restaurant can do this.
 */
export async function verifyPurchase(passId: string, dishIds: string[]) {
  return recordPurchase('verify_purchase', passId, dishIds);
}

/**
 * The diner's "Test scan (no business phone)" shortcut for rehearsing alone: verifies their own
 * pass. Demo-only: the function exists on the local database and chomp-demo, not in production.
 */
export async function testScan(passId: string, dishIds: string[]) {
  return recordPurchase('demo_test_scan', passId, dishIds);
}

async function recordPurchase(fn: 'verify_purchase' | 'demo_test_scan', passId: string, dishIds: string[]) {
  if (dishIds.length === 0) throw new Error('Select at least one item.');
  const result = await rpc<{ order_id: string; already: boolean }>(fn, { p_pass: passId, p_dishes: dishIds });
  notifyDbChanged();
  return result.order_id;
}

export function getOrder(orderId: string) {
  return rpc<Order | null>('get_order', { p_order: orderId });
}

export type ReviewInput = { dishId: string; rating: number; comment: string };

/** Saves the signed-in diner's ratings for their verified order and marks its pass as reviewed. */
export async function submitReviews(orderId: string, reviews: ReviewInput[]) {
  await rpc<null>('submit_reviews', {
    p_order: orderId,
    p_reviews: reviews.map((r) => ({ dish_id: r.dishId, rating: r.rating, comment: r.comment })),
  });
  notifyDbChanged();
}

/** Live rating + rank for a dish after a review, for the "your ratings are live" summary. */
export function dishStanding(dishId: string) {
  return rpc<RankedDish | null>('dish_standing', { p_dish: dishId });
}

/** The signed-in diner's ratings. */
export function listMyReviews() {
  return rpc<MyReview[]>('list_my_reviews');
}

// --- Business ------------------------------------------------------------------------------

/** The signed-in owner's restaurant dashboard. */
export function businessDashboard() {
  return rpc<BusinessDashboard | null>('business_dashboard');
}

/** The signed-in owner's menu ranked by live dish rating. */
export function businessMenu() {
  return rpc<RankedDish[]>('business_menu');
}

/**
 * Clears everything the demo creates: passes, purchases, ratings, and businesses and accounts
 * made through sign-up. Seeded restaurants and the demo accounts stay. Demo-only (local database
 * and chomp-demo).
 */
export async function resetDemoData() {
  await rpc<null>('reset_demo');
  notifyDbChanged();
}
