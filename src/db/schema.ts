import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { DEMO_USER, dishPhoto, parseTime, RESTAURANTS } from './seed';

/**
 * Bump this whenever the tables or seed data change. This is a prototype, so a version change
 * simply rebuilds the database from the seed (which also clears any saved reviews and passes).
 */
export const SCHEMA_VERSION = 1;

const TABLES = ['reviews', 'order_items', 'orders', 'passes', 'session', 'dishes', 'hours', 'restaurants', 'users'];

const CREATE = `
CREATE TABLE users (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  city TEXT NOT NULL,
  avatar TEXT
);

-- At most one signed-in user on this device.
CREATE TABLE session (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  signed_in_at TEXT NOT NULL
);

CREATE TABLE restaurants (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  cuisine TEXT NOT NULL,
  emoji TEXT NOT NULL,
  price TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  distance TEXT NOT NULL,
  followers INTEGER NOT NULL,
  image TEXT NOT NULL,
  blurb TEXT NOT NULL
);

-- One row per open day; days without a row are closed. day: 0 = Sunday ... 6 = Saturday.
-- Minutes from midnight; close_min can exceed 1440 for places open past midnight.
CREATE TABLE hours (
  restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  day INTEGER NOT NULL CHECK (day BETWEEN 0 AND 6),
  open_min INTEGER NOT NULL,
  close_min INTEGER NOT NULL,
  PRIMARY KEY (restaurant_id, day)
);

CREATE TABLE dishes (
  id TEXT PRIMARY KEY NOT NULL,
  restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  image TEXT,
  seed_rating_sum REAL NOT NULL DEFAULT 0,
  seed_rating_count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX dishes_by_name ON dishes (name COLLATE NOCASE);
CREATE INDEX dishes_by_restaurant ON dishes (restaurant_id);

-- A QR pass a diner saves for a planned visit. The restaurant scans it to verify a purchase.
CREATE TABLE passes (
  id TEXT PRIMARY KEY NOT NULL,
  code TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
  dish_id TEXT NOT NULL REFERENCES dishes(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'verified', 'reviewed')),
  order_id TEXT,
  created_at TEXT NOT NULL
);

-- A purchase the restaurant verified by scanning a pass.
CREATE TABLE orders (
  id TEXT PRIMARY KEY NOT NULL,
  pass_id TEXT NOT NULL REFERENCES passes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
  verified_at TEXT NOT NULL
);

CREATE TABLE order_items (
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  dish_id TEXT NOT NULL REFERENCES dishes(id),
  PRIMARY KEY (order_id, dish_id)
);

CREATE TABLE reviews (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dish_id TEXT NOT NULL REFERENCES dishes(id),
  restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
  order_id TEXT REFERENCES orders(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (order_id, dish_id)
);
CREATE INDEX reviews_by_dish ON reviews (dish_id);
CREATE INDEX reviews_by_user ON reviews (user_id);

-- Live rating per dish: the seeded starting ratings plus every review saved in the app.
CREATE VIEW dish_stats AS
SELECT
  d.id, d.restaurant_id, d.name, d.description, d.price_cents, d.image,
  d.seed_rating_count + COUNT(rv.id) AS rating_count,
  CASE WHEN d.seed_rating_count + COUNT(rv.id) = 0 THEN 0
       ELSE (d.seed_rating_sum + COALESCE(SUM(rv.rating), 0)) * 1.0 / (d.seed_rating_count + COUNT(rv.id))
  END AS avg_rating
FROM dishes d
LEFT JOIN reviews rv ON rv.dish_id = d.id
GROUP BY d.id;
`;

export async function hashPassword(salt: string, password: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

/** Creates the tables and seed data on first launch, or rebuilds them after a schema bump. */
export async function migrate(db: SQLiteDatabase) {
  try {
    await db.execAsync('PRAGMA journal_mode = WAL');
  } catch {
    // Not supported by every backend (e.g. web); the default journal mode is fine.
  }
  await db.execAsync('PRAGMA foreign_keys = ON');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((row?.user_version ?? 0) === SCHEMA_VERSION) return;

  await db.execAsync(['DROP VIEW IF EXISTS dish_stats;', ...TABLES.map((t) => `DROP TABLE IF EXISTS ${t};`)].join('\n'));
  await db.execAsync(CREATE);
  await seed(db);
  await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
}

async function seed(db: SQLiteDatabase) {
  const salt = Crypto.randomUUID();
  const hash = await hashPassword(salt, DEMO_USER.password);

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO users (id, email, password_salt, password_hash, name, handle, city, avatar) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      DEMO_USER.id,
      DEMO_USER.email,
      salt,
      hash,
      DEMO_USER.name,
      DEMO_USER.handle,
      DEMO_USER.city,
      DEMO_USER.avatar,
    );

    for (const r of RESTAURANTS) {
      await db.runAsync(
        `INSERT INTO restaurants (id, name, cuisine, emoji, price, area, address, phone, distance, followers, image, blurb)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        r.id,
        r.name,
        r.cuisine,
        r.emoji,
        r.price,
        r.area,
        r.address,
        r.phone,
        r.distance,
        r.followers,
        r.image,
        r.blurb,
      );

      for (let day = 0; day < 7; day++) {
        const span = r.hours[day];
        if (!span) continue;
        await db.runAsync(
          'INSERT INTO hours (restaurant_id, day, open_min, close_min) VALUES (?, ?, ?, ?)',
          r.id,
          day,
          parseTime(span[0]),
          parseTime(span[1]),
        );
      }

      for (const [name, description, price, avg, count] of r.dishes) {
        await db.runAsync(
          `INSERT INTO dishes (id, restaurant_id, name, description, price_cents, image, seed_rating_sum, seed_rating_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          `${r.id}--${slug(name)}`,
          r.id,
          name,
          description,
          Math.round(price * 100),
          dishPhoto(name),
          avg * count,
          count,
        );
      }
    }
  });
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
