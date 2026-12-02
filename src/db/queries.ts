import * as Crypto from 'expo-crypto';

import { getDb, notifyDbChanged } from './client';
import { hashPassword } from './schema';

// --- Types ---------------------------------------------------------------------------------
export type User = { id: string; email: string; name: string; handle: string; city: string; avatar: string | null };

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
  /** The signed-in user's latest rating for this dish, if any. */
  my_rating: number | null;
  /** 1 if the signed-in user already has an active QR pass for this dish. */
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
  /** Number of items rated for this pass's order (0 until reviewed). */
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

// --- Helpers -------------------------------------------------------------------------------
const likeEscape = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);
const now = () => new Date().toISOString();

async function hoursByRestaurant(ids: string[]) {
  const map = new Map<string, HoursRow[]>();
  if (ids.length === 0) return map;
  const db = await getDb();
  const rows = await db.getAllAsync<HoursRow>(
    `SELECT * FROM hours WHERE restaurant_id IN (${ids.map(() => '?').join(',')}) ORDER BY day`,
    ids,
  );
  for (const row of rows) {
    const list = map.get(row.restaurant_id) ?? [];
    list.push(row);
    map.set(row.restaurant_id, list);
  }
  return map;
}

// Per-user columns for dish rows: the user's latest rating and whether they hold an active pass.
const MINE = `(SELECT rv.rating FROM reviews rv WHERE rv.dish_id = ds.id AND rv.user_id = $userId
   ORDER BY rv.created_at DESC LIMIT 1) AS my_rating,
  EXISTS (SELECT 1 FROM passes p WHERE p.dish_id = ds.id AND p.user_id = $userId AND p.status = 'active') AS has_pass`;

const TOP_DISH = `
  (SELECT ds.name FROM dish_stats ds WHERE ds.restaurant_id = r.id ORDER BY ds.avg_rating DESC, ds.rating_count DESC LIMIT 1) AS top_dish,
  (SELECT ds.avg_rating FROM dish_stats ds WHERE ds.restaurant_id = r.id ORDER BY ds.avg_rating DESC, ds.rating_count DESC LIMIT 1) AS top_rating`;

// --- Search & browse -----------------------------------------------------------------------

/** Autocomplete for dish search: distinct menu item names, prefix matches first. */
export async function suggestDishes(query: string, limit = 8): Promise<DishSuggestion[]> {
  const db = await getDb();
  const q = query.trim();
  if (!q) {
    // Before typing: the dishes served at the most places.
    return db.getAllAsync<DishSuggestion>(
      `SELECT name, COUNT(*) AS spots, MAX(avg_rating) AS best FROM dish_stats
       GROUP BY name COLLATE NOCASE ORDER BY spots DESC, best DESC LIMIT ?`,
      limit,
    );
  }
  const e = likeEscape(q);
  return db.getAllAsync<DishSuggestion>(
    `SELECT name, COUNT(*) AS spots, MAX(avg_rating) AS best FROM dish_stats
     WHERE name LIKE $any ESCAPE '\\'
     GROUP BY name COLLATE NOCASE
     ORDER BY CASE WHEN name LIKE $prefix ESCAPE '\\' THEN 0 WHEN name LIKE $word ESCAPE '\\' THEN 1 ELSE 2 END,
              spots DESC, best DESC
     LIMIT $limit`,
    { $any: `%${e}%`, $prefix: `${e}%`, $word: `% ${e}%`, $limit: limit },
  );
}

/** Every restaurant serving the dish, best rated first. */
export async function dishAcrossRestaurants(name: string, userId: string | null): Promise<DishAtRestaurant[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Omit<DishAtRestaurant, 'hours'>>(
    `SELECT ds.*, ${MINE},
       r.name AS restaurant_name, r.image AS restaurant_image, r.area, r.address, r.distance, r.emoji
     FROM dish_stats ds JOIN restaurants r ON r.id = ds.restaurant_id
     WHERE ds.name = $name COLLATE NOCASE
     ORDER BY ds.avg_rating DESC, ds.rating_count DESC`,
    { $name: name, $userId: userId },
  );
  const hours = await hoursByRestaurant(rows.map((r) => r.restaurant_id));
  return rows.map((r) => ({ ...r, hours: hours.get(r.restaurant_id) ?? [] }));
}

/** Place search by restaurant name (cuisine and area also match, ranked lower). */
export async function searchRestaurants(query: string): Promise<RestaurantSummary[]> {
  const db = await getDb();
  const q = query.trim();
  const e = likeEscape(q);
  const rows = await db.getAllAsync<Omit<RestaurantSummary, 'hours'>>(
    q
      ? `SELECT r.*, ${TOP_DISH} FROM restaurants r
         WHERE r.name LIKE $any ESCAPE '\\' OR r.cuisine LIKE $any ESCAPE '\\' OR r.area LIKE $any ESCAPE '\\'
         ORDER BY CASE WHEN r.name LIKE $prefix ESCAPE '\\' THEN 0 WHEN r.name LIKE $any ESCAPE '\\' THEN 1 ELSE 2 END, r.name`
      : `SELECT r.*, ${TOP_DISH} FROM restaurants r ORDER BY r.name`,
    q ? { $any: `%${e}%`, $prefix: `${e}%` } : {},
  );
  const hours = await hoursByRestaurant(rows.map((r) => r.id));
  return rows.map((r) => ({ ...r, hours: hours.get(r.id) ?? [] }));
}

/** All restaurants for the home feed, nearest first. */
export async function feedRestaurants(): Promise<RestaurantSummary[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Omit<RestaurantSummary, 'hours'>>(
    `SELECT r.*, ${TOP_DISH} FROM restaurants r ORDER BY CAST(r.distance AS REAL)`,
  );
  const hours = await hoursByRestaurant(rows.map((r) => r.id));
  return rows.map((r) => ({ ...r, hours: hours.get(r.id) ?? [] }));
}

export async function restaurantDetail(id: string, userId: string | null) {
  const db = await getDb();
  const restaurant = await db.getFirstAsync<Restaurant>('SELECT * FROM restaurants WHERE id = ?', id);
  if (!restaurant) return null;
  const [menu, hours] = await Promise.all([
    db.getAllAsync<Dish>(
      `SELECT ds.*, ${MINE} FROM dish_stats ds WHERE ds.restaurant_id = $id
       ORDER BY ds.avg_rating DESC, ds.rating_count DESC`,
      { $id: id, $userId: userId },
    ),
    hoursByRestaurant([id]),
  ]);
  return { restaurant, menu, hours: hours.get(id) ?? [] };
}

// --- Auth ----------------------------------------------------------------------------------
const USER_COLUMNS = 'u.id, u.email, u.name, u.handle, u.city, u.avatar';

export async function verifyCredentials(email: string, password: string): Promise<User | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<User & { password_salt: string; password_hash: string }>(
    `SELECT ${USER_COLUMNS}, u.password_salt, u.password_hash FROM users u WHERE u.email = ?`,
    email.trim(),
  );
  if (!row) return null;
  const hash = await hashPassword(row.password_salt, password);
  if (hash !== row.password_hash) return null;
  return { id: row.id, email: row.email, name: row.name, handle: row.handle, city: row.city, avatar: row.avatar };
}

export async function getUser(id: string) {
  const db = await getDb();
  return db.getFirstAsync<User>(`SELECT ${USER_COLUMNS} FROM users u WHERE u.id = ?`, id);
}

export async function getSessionUser() {
  const db = await getDb();
  return db.getFirstAsync<User>(`SELECT ${USER_COLUMNS} FROM session s JOIN users u ON u.id = s.user_id WHERE s.id = 1`);
}

export async function saveSession(userId: string) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO session (id, user_id, signed_in_at) VALUES (1, ?, ?)', userId, now());
}

export async function clearSession() {
  const db = await getDb();
  await db.runAsync('DELETE FROM session');
}

// --- QR passes -----------------------------------------------------------------------------

/** Saves a QR pass for a planned visit. Reuses an existing active pass for the same dish. */
export async function createPass(userId: string, restaurantId: string, dishId: string) {
  const db = await getDb();
  const existing = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM passes WHERE user_id = ? AND restaurant_id = ? AND dish_id = ? AND status = 'active'`,
    userId,
    restaurantId,
    dishId,
  );
  if (existing) return { id: existing.id, created: false };

  const id = Crypto.randomUUID();
  const code = `CH-${id.slice(0, 4)}-${id.slice(4, 8)}`.toUpperCase();
  await db.runAsync(
    `INSERT INTO passes (id, code, user_id, restaurant_id, dish_id, status, created_at) VALUES (?, ?, ?, ?, ?, 'active', ?)`,
    id,
    code,
    userId,
    restaurantId,
    dishId,
    now(),
  );
  notifyDbChanged();
  return { id, created: true };
}

const PASS_SELECT = `
  SELECT p.id, p.code, p.status, p.order_id, p.created_at, p.restaurant_id, p.dish_id,
    r.name AS restaurant_name, r.emoji AS restaurant_emoji, r.address, d.name AS dish_name,
    (SELECT COUNT(*) FROM reviews rv WHERE rv.order_id = p.order_id) AS rated_count
  FROM passes p
  JOIN restaurants r ON r.id = p.restaurant_id
  JOIN dishes d ON d.id = p.dish_id`;

export async function listPasses(userId: string) {
  const db = await getDb();
  return db.getAllAsync<Pass>(
    `${PASS_SELECT} WHERE p.user_id = ?
     ORDER BY CASE p.status WHEN 'active' THEN 0 WHEN 'verified' THEN 1 ELSE 2 END, p.created_at DESC`,
    userId,
  );
}

export async function getPass(id: string) {
  const db = await getDb();
  const pass = await db.getFirstAsync<Pass & { user_id: string }>(
    `${PASS_SELECT.replace('p.id, p.code', 'p.id, p.user_id, p.code')} WHERE p.id = ?`,
    id,
  );
  if (!pass) return null;
  const owner = await getUser(pass.user_id);
  return { ...pass, user_name: owner?.name ?? 'Diner' };
}

/** The restaurant's side of a scan: record which menu items were bought on this pass. */
export async function verifyPurchase(passId: string, dishIds: string[]) {
  if (dishIds.length === 0) throw new Error('Select at least one item.');
  const db = await getDb();
  const pass = await db.getFirstAsync<{ user_id: string; restaurant_id: string; status: PassStatus; order_id: string | null }>(
    'SELECT user_id, restaurant_id, status, order_id FROM passes WHERE id = ?',
    passId,
  );
  if (!pass) throw new Error('Pass not found.');
  if (pass.status !== 'active' && pass.order_id) return pass.order_id;

  const orderId = Crypto.randomUUID();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO orders (id, pass_id, user_id, restaurant_id, verified_at) VALUES (?, ?, ?, ?, ?)',
      orderId,
      passId,
      pass.user_id,
      pass.restaurant_id,
      now(),
    );
    for (const dishId of dishIds) {
      await db.runAsync('INSERT INTO order_items (order_id, dish_id) VALUES (?, ?)', orderId, dishId);
    }
    await db.runAsync(`UPDATE passes SET status = 'verified', order_id = ? WHERE id = ?`, orderId, passId);
  });
  notifyDbChanged();
  return orderId;
}

export async function getOrder(orderId: string): Promise<Order | null> {
  const db = await getDb();
  const order = await db.getFirstAsync<Omit<Order, 'items'>>(
    `SELECT o.id, o.pass_id, o.restaurant_id, o.verified_at, r.name AS restaurant_name, r.emoji AS restaurant_emoji
     FROM orders o JOIN restaurants r ON r.id = o.restaurant_id WHERE o.id = ?`,
    orderId,
  );
  if (!order) return null;
  const items = await db.getAllAsync<OrderItem>(
    `SELECT d.id AS dish_id, d.name, d.description, d.price_cents, d.image, rv.rating, rv.comment
     FROM order_items oi
     JOIN dishes d ON d.id = oi.dish_id
     LEFT JOIN reviews rv ON rv.order_id = oi.order_id AND rv.dish_id = oi.dish_id
     WHERE oi.order_id = ?
     ORDER BY d.name`,
    orderId,
  );
  return { ...order, items };
}

export type ReviewInput = { dishId: string; rating: number; comment: string };

/** Saves the diner's ratings for a verified order and marks its pass as reviewed. */
export async function submitReviews(orderId: string, userId: string, reviews: ReviewInput[]) {
  const db = await getDb();
  const order = await db.getFirstAsync<{ pass_id: string; restaurant_id: string; user_id: string }>(
    'SELECT pass_id, restaurant_id, user_id FROM orders WHERE id = ?',
    orderId,
  );
  if (!order) throw new Error('Order not found.');
  if (order.user_id !== userId) throw new Error('This order belongs to a different account.');

  await db.withTransactionAsync(async () => {
    for (const r of reviews) {
      await db.runAsync(
        `INSERT OR REPLACE INTO reviews (id, user_id, dish_id, restaurant_id, order_id, rating, comment, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        Crypto.randomUUID(),
        userId,
        r.dishId,
        order.restaurant_id,
        orderId,
        Math.max(1, Math.min(5, Math.round(r.rating))),
        r.comment.trim() || null,
        now(),
      );
    }
    await db.runAsync(`UPDATE passes SET status = 'reviewed' WHERE id = ?`, order.pass_id);
  });
  notifyDbChanged();
}

/** Live rating + rank for dishes after a review, for the "your ratings are live" summary. */
export async function dishStanding(dishId: string) {
  const db = await getDb();
  return db.getFirstAsync<{ name: string; avg_rating: number; rating_count: number; rank: number; spots: number }>(
    `SELECT ds.name, ds.avg_rating, ds.rating_count,
       (SELECT COUNT(*) + 1 FROM dish_stats o WHERE o.name = ds.name COLLATE NOCASE
          AND (o.avg_rating > ds.avg_rating OR (o.avg_rating = ds.avg_rating AND o.rating_count > ds.rating_count))) AS rank,
       (SELECT COUNT(*) FROM dish_stats o WHERE o.name = ds.name COLLATE NOCASE) AS spots
     FROM dish_stats ds WHERE ds.id = ?`,
    dishId,
  );
}

export async function listMyReviews(userId: string) {
  const db = await getDb();
  return db.getAllAsync<MyReview>(
    `SELECT rv.id, rv.rating, rv.comment, rv.created_at, d.name AS dish_name, r.id AS restaurant_id, r.name AS restaurant_name
     FROM reviews rv JOIN dishes d ON d.id = rv.dish_id JOIN restaurants r ON r.id = rv.restaurant_id
     WHERE rv.user_id = ? ORDER BY rv.created_at DESC`,
    userId,
  );
}

/** Clears everything the demo creates (passes, purchases, reviews). Keeps the account. */
export async function resetDemoData() {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM reviews; DELETE FROM order_items; DELETE FROM orders; DELETE FROM passes;');
  });
  notifyDbChanged();
}
