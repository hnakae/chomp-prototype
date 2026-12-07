// Checks real sign-in end to end against the LOCAL database (never chomp-demo): every account
// flow the app uses, and everything each kind of account must be refused.
// Usage: npx supabase start (once), then npm run test:auth
// Emails (6-digit codes) are read from the local mail catcher, Mailpit.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(root, 'package.json'));
const { createClient } = require('@supabase/supabase-js');

// The demo owner's login lives in src/db/seed.ts (resolve the app's "@/..." alias to load it).
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const base = join(root, 'src', specifier.slice(2));
      const file = ['.ts', '.tsx', '/index.ts'].map((ext) => base + ext).find((f) => existsSync(f));
      if (file) return nextResolve(pathToFileURL(file).href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { DEMO_OWNER } = await import(pathToFileURL(join(root, 'src/db/seed.ts')).href);

const status = JSON.parse(execSync('npx supabase status -o json', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
const API = status.API_URL;
const KEY = status.PUBLISHABLE_KEY ?? status.ANON_KEY;
const MAILPIT = status.MAILPIT_URL;
if (!/127\.0\.0\.1|localhost/.test(API)) throw new Error(`Refusing to run against ${API}: local database only.`);

const run = Date.now().toString(36);
const email = (who) => `${who}-${run}@chomp.test`;
const PASSWORD = `pw-${run}-A1`;

// --- Tiny test harness ----------------------------------------------------------------------
let passed = 0;
const failures = [];
async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ok   ${name}`);
  } catch (error) {
    failures.push(name);
    console.log(`  FAIL ${name}\n       ${error.message}`);
  }
}
function expect(condition, message) {
  if (!condition) throw new Error(message);
}
const section = (title) => console.log(`\n${title}`);

/** A separate app session (like one phone). */
const phone = () => createClient(API, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

async function rpc(client, fn, args = {}) {
  const { data, error } = await client.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data;
}
async function rpcError(client, fn, args = {}) {
  const { error } = await client.rpc(fn, args);
  return error?.message ?? null;
}

/** The newest 6-digit code emailed to this address. */
async function codeFor(address, subjectWord, since) {
  for (let i = 0; i < 40; i += 1) {
    const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`);
    const { messages = [] } = await res.json();
    const hit = messages.find((m) => m.Subject.includes(subjectWord) && new Date(m.Created).getTime() >= since - 2000);
    if (hit) {
      const full = await (await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`)).json();
      const code = /\b(\d{6})\b/.exec(full.Text ?? full.HTML ?? '')?.[1];
      if (code) return code;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`No "${subjectWord}" email reached ${address}`);
}

async function signUpConfirmed(client, address, name, role) {
  const since = Date.now();
  const { data, error } = await client.auth.signUp({ email: address, password: PASSWORD, options: { data: { name, role } } });
  if (error) throw new Error(error.message);
  expect(!data.session, 'sign-up should wait for the emailed code (confirmations are on locally)');
  const code = await codeFor(address, 'code', since);
  const verified = await client.auth.verifyOtp({ email: address, token: code, type: 'email' });
  if (verified.error) throw new Error(verified.error.message);
  expect(verified.data.session, 'confirming the code should sign in');
}

const guest = phone();
const dinerA = phone();
const dinerB = phone();
const owner = phone(); // the demo owner (Copper Comal)
const owner2 = phone(); // a business created through sign-up
const PLACE = DEMO_OWNER.restaurantId;
const AL_PASTOR = `${PLACE}--al-pastor-tacos`;
const BIRRIA = `${PLACE}--birria-tacos`;
let passId;
let orderId;
let owner2Restaurant;

console.log(`Testing against ${API} (run ${run})`);

section('Guests (signed out)');
await check('can browse: feed, dish suggestions, dish ranking, restaurant page', async () => {
  expect((await rpc(guest, 'feed_restaurants')).length >= 12, 'feed should list the seeded restaurants');
  expect((await rpc(guest, 'suggest_dishes', { q: 'taco', lim: 5 })).length > 0, 'no suggestions');
  const rows = await rpc(guest, 'dish_across_restaurants', { p_name: 'Al Pastor Tacos' });
  expect(rows.length > 1 && rows.every((r) => r.my_rating === null), 'ranking should work with no personal rating');
  expect((await rpc(guest, 'restaurant_detail', { p_id: PLACE })).menu.length > 0, 'restaurant page empty');
});
await check('can read rating totals (dish_stats) but not individual ratings, passes or orders', async () => {
  const stats = await guest.from('dish_stats').select('id, avg_rating, rating_count').eq('id', AL_PASTOR).single();
  expect(!stats.error && stats.data.rating_count > 0, 'dish_stats should be public');
  for (const table of ['reviews', 'passes', 'orders', 'order_items', 'profiles']) {
    const { data, error } = await guest.from(table).select('*').limit(1);
    expect(error || data.length === 0, `guests could read ${table}`);
  }
});
await check('cannot call account, business, demo or helper functions', async () => {
  const blocked = [
    ['create_pass', { p_restaurant: PLACE, p_dish: AL_PASTOR }],
    ['list_passes', {}],
    ['business_dashboard', {}],
    ['verify_purchase', { p_pass: '00000000-0000-0000-0000-000000000000', p_dishes: [AL_PASTOR] }],
    ['reset_demo', {}],
    ['demo_test_scan', { p_pass: '00000000-0000-0000-0000-000000000000', p_dishes: [AL_PASTOR] }],
    ['delete_my_account', {}],
    ['profile_json', { p_id: '00000000-0000-0000-0000-000000000000' }],
    ['record_purchase', { p_pass: '00000000-0000-0000-0000-000000000000', p_dishes: [AL_PASTOR] }],
  ];
  for (const [fn, args] of blocked) {
    const message = await rpcError(guest, fn, args);
    expect(message, `guests could call ${fn}`);
  }
});
await check('the old id-trusting functions are gone', async () => {
  expect(await rpcError(guest, 'sign_in', { p_email: 'x', p_password: 'y', p_role: 'diner' }), 'sign_in still exists');
  expect(await rpcError(guest, 'get_user', { p_id: 'user-demo' }), 'get_user still exists');
});

section('Diner sign-up, confirmation and sign-in');
await check('sign-up sends a 6-digit code; the code confirms and signs in', async () => {
  await signUpConfirmed(dinerA, email('diner-a'), 'Dana Diner', 'diner');
  const me = await rpc(dinerA, 'my_profile');
  expect(me.role === 'diner' && me.name === 'Dana Diner' && me.handle === '@danadiner', `unexpected profile ${JSON.stringify(me)}`);
  expect(me.email === email('diner-a'), 'profile should carry the email');
});
await check('signing up again with the same email is refused or detectable', async () => {
  // Depending on the project's settings Supabase either says user_already_exists or returns a
  // user with no identities (to hide which emails exist); the app handles both.
  const { data, error } = await phone().auth.signUp({ email: email('diner-a'), password: PASSWORD });
  const detected = error?.code === 'user_already_exists' || (!error && data.user?.identities?.length === 0);
  expect(detected, `repeat sign-up looked like a new account (${error?.code ?? 'no error'})`);
});
await check('an unconfirmed account cannot sign in (email_not_confirmed)', async () => {
  const since = Date.now();
  await dinerB.auth.signUp({ email: email('diner-b'), password: PASSWORD, options: { data: { name: 'Ben Diner', role: 'diner' } } });
  const { error } = await phone().auth.signInWithPassword({ email: email('diner-b'), password: PASSWORD });
  expect(error?.code === 'email_not_confirmed', `expected email_not_confirmed, got ${error?.code}`);
  const code = await codeFor(email('diner-b'), 'code', since);
  const verified = await dinerB.auth.verifyOtp({ email: email('diner-b'), token: code, type: 'email' });
  expect(!verified.error, verified.error?.message);
});
await check('a wrong password is refused', async () => {
  const { error } = await phone().auth.signInWithPassword({ email: email('diner-a'), password: 'not-it' });
  expect(error?.code === 'invalid_credentials', `expected invalid_credentials, got ${error?.code}`);
});
await check('the seeded demo owner signs in with Supabase Auth', async () => {
  const { error } = await owner.auth.signInWithPassword({ email: DEMO_OWNER.email, password: DEMO_OWNER.password });
  expect(!error, error?.message);
  const me = await rpc(owner, 'my_profile');
  expect(me.role === 'owner' && me.restaurant_id === PLACE, `unexpected owner profile ${JSON.stringify(me)}`);
});

section('Business sign-up');
await check('an owner signs up, confirms, and launches a page that shows up in search', async () => {
  await signUpConfirmed(owner2, email('owner-2'), 'Test Kitchen', 'owner');
  const result = await rpc(owner2, 'create_business', {
    p: {
      name: 'Test Kitchen',
      cuisine: 'Mexican',
      emoji: '🌮',
      description: '',
      address: '1 Test St, Salem, OR',
      phone: '',
      website: '',
      image: '',
      hours: [{ day: 1, open_min: 600, close_min: 1200 }],
      dishes: [{ name: 'Test Tacos', description: '', price_cents: 500, image: null }],
    },
  });
  owner2Restaurant = result.restaurant_id;
  expect(result.user.restaurant_id === owner2Restaurant, 'profile should point at the new restaurant');
  const found = await rpc(guest, 'search_restaurants', { q: 'Test Kitchen' });
  expect(found.some((r) => r.id === owner2Restaurant), 'new restaurant not in search');
});
await check('an owner can launch only one page; a diner cannot launch one', async () => {
  const again = await rpcError(owner2, 'create_business', { p: { name: 'Second Place' } });
  expect(again?.includes('already runs'), `expected "already runs", got ${again}`);
  const diner = await rpcError(dinerA, 'create_business', { p: { name: 'Sneaky Diner Place' } });
  expect(diner?.includes('diner account'), `expected a diner refusal, got ${diner}`);
});

section('Live updates follow the same rules');
const events = { owner: [], dinerB: [], guest: [] };
const listen = (client, bucket) =>
  new Promise((resolve) => {
    client
      .channel(`test-${bucket}-${run}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'passes' }, (p) => events[bucket].push(p.new))
      .subscribe((s) => s === 'SUBSCRIBED' && resolve());
  });
await Promise.all([listen(owner, 'owner'), listen(dinerB, 'dinerB'), listen(guest, 'guest')]);
await new Promise((r) => setTimeout(r, 1500)); // let the new subscriptions settle

section('QR passes');
await check('a diner saves a pass', async () => {
  const result = await rpc(dinerA, 'create_pass', { p_restaurant: PLACE, p_dish: AL_PASTOR });
  passId = result.id;
  expect(result.created && passId, 'no pass created');
  expect((await rpc(dinerA, 'list_passes')).some((p) => p.id === passId), 'pass missing from list_passes');
});
await check('the restaurant hears about the new pass live; other diners and guests do not', async () => {
  // Wait up to 8s for the owner's event (the local stack can be slow right after a restart).
  for (let i = 0; i < 32 && !events.owner.some((p) => p.id === passId); i += 1) {
    await new Promise((r) => setTimeout(r, 250));
  }
  await new Promise((r) => setTimeout(r, 500)); // give any wrongly-delivered events time to land
  expect(events.owner.some((p) => p.id === passId), 'owner got no live event');
  expect(!events.dinerB.some((p) => p.id === passId), 'another diner got the live event');
  expect(!events.guest.some((p) => p.id === passId), 'a guest got the live event');
});
await check('an owner account cannot save a pass', async () => {
  expect(await rpcError(owner, 'create_pass', { p_restaurant: PLACE, p_dish: AL_PASTOR }), 'owner saved a pass');
});
await check('another diner cannot see the pass (function, list or table)', async () => {
  expect((await rpc(dinerB, 'get_pass', { p_id: passId })) === null, 'get_pass leaked');
  expect(!(await rpc(dinerB, 'list_passes')).some((p) => p.id === passId), 'list_passes leaked');
  const { data } = await dinerB.from('passes').select('id').eq('id', passId);
  expect(data.length === 0, 'passes table leaked');
});
await check('the restaurant sees the pass in full, with the diner name', async () => {
  const pass = await rpc(owner, 'get_pass', { p_id: passId });
  expect(pass?.user_name === 'Dana Diner', `expected the diner name, got ${pass?.user_name}`);
  const dash = await rpc(owner, 'business_dashboard');
  expect(dash.waiting.some((p) => p.id === passId), 'pass not in the waiting list');
});
await check('another restaurant only learns whose pass it is, and cannot verify it', async () => {
  const pass = await rpc(owner2, 'get_pass', { p_id: passId });
  expect(pass?.user_name === 'A Chomp diner' && pass.user_id === null, 'diner details leaked to another restaurant');
  const byCode = await rpc(owner2, 'find_pass', { p_code: pass.code });
  expect(byCode?.restaurant_id === PLACE, 'find_pass should say whose restaurant it is');
  const message = await rpcError(owner2, 'verify_purchase', { p_pass: passId, p_dishes: [AL_PASTOR] });
  expect(message?.includes('This pass is for'), `expected "This pass is for …", got ${message}`);
  const dash = await rpc(owner2, 'business_dashboard');
  expect(dash.restaurant.id === owner2Restaurant && !dash.waiting.some((p) => p.id === passId), 'saw another dashboard');
});
await check('a diner cannot verify a purchase, and cannot Test-scan someone else’s pass', async () => {
  const own = await rpcError(dinerA, 'verify_purchase', { p_pass: passId, p_dishes: [AL_PASTOR] });
  expect(own?.includes('Sign in to your business'), `diner verified: ${own}`);
  const other = await rpcError(dinerB, 'demo_test_scan', { p_pass: passId, p_dishes: [AL_PASTOR] });
  expect(other?.includes('Pass not found'), `test scan of another diner's pass: ${other}`);
});
await check('the restaurant verifies the purchase', async () => {
  const result = await rpc(owner, 'verify_purchase', { p_pass: passId, p_dishes: [AL_PASTOR, BIRRIA] });
  orderId = result.order_id;
  expect(orderId && !result.already, 'no order');
  expect((await rpc(dinerA, 'get_pass', { p_id: passId })).status === 'verified', 'pass not verified');
});

section('Ratings');
let before;
await check('only the diner (and the restaurant) can open the order', async () => {
  expect((await rpc(dinerB, 'get_order', { p_order: orderId })) === null, 'another diner opened the order');
  expect((await rpc(owner2, 'get_order', { p_order: orderId })) === null, 'another restaurant opened the order');
  expect((await rpc(owner, 'get_order', { p_order: orderId }))?.items.length === 2, 'restaurant could not open the order');
  expect((await rpc(dinerA, 'get_order', { p_order: orderId }))?.items.length === 2, 'diner could not open the order');
});
await check('another diner cannot rate the order', async () => {
  const message = await rpcError(dinerB, 'submit_reviews', { p_order: orderId, p_reviews: [{ dish_id: AL_PASTOR, rating: 1 }] });
  expect(message?.includes('Order not found'), `expected a refusal, got ${message}`);
});
await check('the diner rates; the public totals and rankings update', async () => {
  before = (await guest.from('dish_stats').select('rating_count').eq('id', AL_PASTOR).single()).data.rating_count;
  await rpc(dinerA, 'submit_reviews', {
    p_order: orderId,
    p_reviews: [
      { dish_id: AL_PASTOR, rating: 5, comment: 'Great' },
      { dish_id: BIRRIA, rating: 4, comment: '' },
    ],
  });
  const after = (await guest.from('dish_stats').select('rating_count').eq('id', AL_PASTOR).single()).data.rating_count;
  expect(after === before + 1, `rating_count ${before} -> ${after}`);
  const mine = (await rpc(dinerA, 'dish_across_restaurants', { p_name: 'Al Pastor Tacos' })).find((r) => r.id === AL_PASTOR);
  expect(mine.my_rating === 5, 'my_rating missing');
  expect((await rpc(dinerA, 'list_my_reviews')).length === 2, 'list_my_reviews');
});
await check('a changed rating moves the totals once, not twice', async () => {
  await rpc(dinerA, 'submit_reviews', { p_order: orderId, p_reviews: [{ dish_id: AL_PASTOR, rating: 3 }] });
  const after = (await guest.from('dish_stats').select('rating_count').eq('id', AL_PASTOR).single()).data.rating_count;
  expect(after === before + 1, `rating_count should stay ${before + 1}, got ${after}`);
});
await check('individual ratings: the diner and the restaurant see them; others do not', async () => {
  const own = await dinerA.from('reviews').select('id');
  const other = await dinerB.from('reviews').select('id');
  const place = await owner.from('reviews').select('id, user_id').eq('order_id', orderId);
  const elsewhere = await owner2.from('reviews').select('id').eq('order_id', orderId);
  expect(own.data.length === 2, `diner saw ${own.data.length}`);
  expect(other.data.length === 0, 'another diner saw ratings');
  expect(place.data.length === 2, 'restaurant could not see its ratings');
  expect(elsewhere.data.length === 0, 'another restaurant saw ratings');
});

section('Profile photos');
// A 1x1 JPEG is enough: storage checks the file type, the app shrinks real photos first.
const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);
const idOf = async (client) => (await client.auth.getUser()).data.user.id;
let photoPath;
await check('a diner uploads a photo to their own folder and saves it on their profile', async () => {
  const id = await idOf(dinerA);
  photoPath = `${id}/avatar-${run}.jpg`;
  const up = await dinerA.storage.from('avatars').upload(photoPath, TINY_JPEG, { contentType: 'image/jpeg' });
  expect(!up.error, up.error?.message);
  const me = await rpc(dinerA, 'set_my_avatar', { p_path: photoPath });
  expect(me.avatar === photoPath, `avatar is ${me.avatar}`);
  const url = guest.storage.from('avatars').getPublicUrl(photoPath).data.publicUrl;
  const res = await fetch(url);
  expect(res.ok, `public photo URL returned ${res.status}`);
});
await check('nobody can upload into someone else’s folder, or claim their photo', async () => {
  const other = await idOf(dinerB);
  const intoOther = await dinerA.storage.from('avatars').upload(`${other}/sneaky-${run}.jpg`, TINY_JPEG, { contentType: 'image/jpeg' });
  expect(intoOther.error, 'uploaded into another account’s folder');
  const asGuest = await guest.storage.from('avatars').upload(`${other}/guest-${run}.jpg`, TINY_JPEG, { contentType: 'image/jpeg' });
  expect(asGuest.error, 'a guest uploaded a photo');
  const claim = await rpcError(dinerB, 'set_my_avatar', { p_path: photoPath });
  expect(claim?.includes('isn’t in your folder') || claim?.includes("isn't in your folder"), `claimed another photo: ${claim}`);
  const missing = await rpcError(dinerB, 'set_my_avatar', { p_path: `${other}/never-uploaded.jpg` });
  expect(missing?.includes('Upload the photo first'), `saved a missing photo: ${missing}`);
});
await check('only the owner can list or delete their photos', async () => {
  const id = await idOf(dinerA);
  const othersView = await dinerB.storage.from('avatars').list(id);
  expect(!othersView.data?.length, 'another account listed the folder');
  const del = await dinerB.storage.from('avatars').remove([photoPath]);
  expect(!del.data?.length, 'another account deleted the photo');
  const own = await dinerA.storage.from('avatars').list(id);
  expect(own.data?.some((f) => photoPath.endsWith(f.name)), 'owner cannot list their folder');
  const removed = await dinerA.storage.from('avatars').remove([photoPath]);
  expect(removed.data?.length === 1, 'owner could not delete their photo');
});

section('Test scan (demo-only)');
await check('a diner can Test-scan their own pass', async () => {
  const pass = await rpc(dinerA, 'create_pass', { p_restaurant: PLACE, p_dish: BIRRIA });
  const result = await rpc(dinerA, 'demo_test_scan', { p_pass: pass.id, p_dishes: [BIRRIA] });
  expect(result.order_id, 'no order from the test scan');
});

section('Forgot password');
const NEW_PASSWORD = `${PASSWORD}-new`;
await check('a code by email resets the password; the old one stops working', async () => {
  const reset = phone();
  const since = Date.now();
  const sent = await reset.auth.resetPasswordForEmail(email('diner-b'));
  expect(!sent.error, sent.error?.message);
  const code = await codeFor(email('diner-b'), 'Reset', since);
  const verified = await reset.auth.verifyOtp({ email: email('diner-b'), token: code, type: 'recovery' });
  expect(!verified.error, verified.error?.message);
  const updated = await reset.auth.updateUser({ password: NEW_PASSWORD });
  expect(!updated.error, updated.error?.message);
  const oldPw = await phone().auth.signInWithPassword({ email: email('diner-b'), password: PASSWORD });
  const newPw = await phone().auth.signInWithPassword({ email: email('diner-b'), password: NEW_PASSWORD });
  expect(oldPw.error && !newPw.error, 'old password still works or new one does not');
});

section('Delete account');
await check('a diner deletes their account: sign-in stops, their ratings leave the totals', async () => {
  await rpc(dinerA, 'delete_my_account');
  const { error } = await phone().auth.signInWithPassword({ email: email('diner-a'), password: PASSWORD });
  expect(error, 'deleted account can still sign in');
  const after = (await guest.from('dish_stats').select('rating_count').eq('id', AL_PASTOR).single()).data.rating_count;
  expect(after === before, `rating_count should be back to ${before}, got ${after}`);
});
await check('an owner deletes their account: their page goes too', async () => {
  await rpc(owner2, 'delete_my_account');
  const found = await rpc(guest, 'search_restaurants', { q: 'Test Kitchen' });
  expect(!found.some((r) => r.id === owner2Restaurant), 'deleted business still listed');
});
await check('Reset demo data clears accounts made by sign-up; demo accounts stay', async () => {
  await rpc(owner, 'reset_demo');
  const gone = await phone().auth.signInWithPassword({ email: email('diner-b'), password: NEW_PASSWORD });
  expect(gone.error, 'signed-up account survived the reset');
  const stays = await phone().auth.signInWithPassword({ email: DEMO_OWNER.email, password: DEMO_OWNER.password });
  expect(!stays.error, 'demo owner lost by the reset');
});

await Promise.all([owner, dinerB, guest].map((c) => c.removeAllChannels()));
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(`Failed:\n${failures.map((f) => `  - ${f}`).join('\n')}`);
  process.exit(1);
}
process.exit(0);
