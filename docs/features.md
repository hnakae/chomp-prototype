# Chomp prototype: what's built

Status as of December 7, 2026, on branch `replace-auth` (real accounts). Expo SDK 58, run in Expo Go. Database and accounts: see [database.md](database.md).

A toggle bar at the top switches between designs A, B and C (plus Web in a browser).

- **Design C is the working demo.** It is the default on phones. It uses Design A's sign-in and branding, Design B's app screens, and a shared online database, so a diner phone and a business phone see each other's actions live.
- **Designs A, B and Web are visual mockups.** Their data is hard-coded in `src/data/mock*.ts`.

## Diner app (Design C)

Tabs: Home · Your Library · Profile.

- **Accounts (Supabase Auth):**
  - **Create account** with name, email and password. Where email confirmation is on, a 6-digit code from the email confirms it.
  - **Sign in** with email and password; you stay signed in between launches. The demo diner's login is in `src/db/seed.ts`.
  - **Forgot password:** an emailed 6-digit code, then a new password.
  - Apple and Google sign-in are hidden until they're built (they need a development build).
  - One account per phone: a diner or a business owner.
- **Home feed:** Salem restaurants from the database.
- **Search is food-first.** Type a food ("al pa" → Al Pastor Tacos · 4 spots), then pick it to see that dish ranked at every place that serves it. Each place shows:
  - open or closed, and today's hours;
  - the address, with Directions in Maps;
  - a "Top rated" label on the #1 spot.

  Typing a restaurant name opens that restaurant's page.
- **Restaurant page:** the weekly hours, and the menu ranked by dish rating.
- **QR pass → verified purchase → rating:**
  1. The diner taps **Get QR pass** on a dish. The pass appears under Profile → My Chomp Passes.
  2. The business scans it. When rehearsing alone, **Test scan** stands in for the business.
  3. The diner rates each verified item with stars and an optional note. Rankings update immediately.
- **Your Library:** dish playlists, modeled on Spotify's Your Library.
  - Search, Playlists/Rated filters, three sort orders, and a list/grid toggle.
  - A pinned **Rated dishes** list built from your ratings.
  - The **+** sheet creates a playlist. Shared playlist, Blend and Folder are marked "Coming soon".
  - Each playlist page lets you add dishes, rename the playlist, delete it, and remove dishes.
  - The ⊕ on any dish ranking row adds that dish to a playlist.
- **Profile:** passes, ratings, Switch to business app (signs you out first), Reset demo data, Sign out, and Delete account.

## Business app (Design C)

Tabs: Dashboard · Scan · Menu · Profile.

- **Business sign in** with Forgot password. The seeded owner of Copper Comal; the login is in `src/db/seed.ts`.
- **Create a free page** in 4 steps:
  1. details, including the owner's email and password;
  2. a cover photo;
  3. opening hours;
  4. the menu.

  **Launch My Page** makes the restaurant appear in diner search right away.
- **Dashboard:**
  - average rating, number of ratings, verified visits, and passes waiting;
  - live lists of passes waiting to be verified and of recent ratings.
- **Scan:** a camera QR scanner, with typing the code as a backup. It rejects passes for another restaurant and passes already used. Then "What did they buy?" leads to **Verify purchase**.
- **Menu:** dishes ranked by rating, with each dish's standing in Salem.
- **Profile:** store details and hours, View public page, Switch to diner app (signs you out first), Reset demo data, Sign out, and Delete account (removes the business page too).

## Shared

- **Live updates between the two phones.** New passes, verifications, ratings and new restaurants appear without refreshing, and some of them show a toast.
- **Seed data:** 12 made-up Salem restaurants. Their dishes overlap, so a food search returns several spots.

## What's real and what's demo-only

Design C is not hard-coded. Accounts are now real; the database still needs the `replace-db` work.

| Part | What it is today | What's missing for real use |
| --- | --- | --- |
| **Database** | A real Postgres database on Supabase: a local copy in Docker for development, and `chomp-demo` in the cloud for demos. Schema changes are migrations pushed with the Supabase CLI (`supabase/migrations/`). Passes, orders and individual ratings are readable only by the diner and that restaurant's owner. | <ul><li>The data is made up (including starting ratings), and Reset demo data wipes it.</li><li>No production project yet (created at launch).</li><li>Distance is a typed-in string; open/closed uses the phone's time zone.</li><li>Photos are stock links; businesses can't upload their own.</li></ul> |
| **Auth** | Supabase Auth: real accounts with signed session tokens. The database reads who is calling from the token, and every function checks it. Sign-up, email confirmation and password reset use 6-digit codes; Delete account is in the app. | <ul><li>Apple and Google sign-in aren't built yet (need a development build).</li><li>Production needs a mail service for confirmation and reset emails.</li><li>Demo-only buttons (Reset demo data, Test scan) still show; they must be hidden in production.</li></ul> |
| **Playlists** | Saved on each phone. | Not backed up or synced. Clearing Expo Go's data erases them. |
| **Designs A, B, Web** | Hard-coded mock data. | Mockups only. |

## Options

### Database

1. **Stay on Supabase and harden it (recommended).**
   - What it keeps: the app already runs on Supabase's database functions and live updates, so no screens change.
   - The work:
     - separate development and production projects;
     - schema changes through migrations with the Supabase CLI;
     - real restaurant data in place of the seed;
     - no Reset button in production.
2. **Another Postgres host (Neon, AWS RDS, …) with our own API**, for example Expo Router API routes on EAS Hosting. This gives more control, but we would rebuild the live updates and the function layer ourselves.
3. **Convex.** A TypeScript backend with live queries built in, which suits the two-phone updates well. It means rewriting all the database functions in TypeScript.
4. **Firebase Firestore.** Mature, but as a document database it makes "rank this dish across every restaurant" harder. It is the weakest fit.

### Auth

1. **Supabase Auth (recommended if we stay on Supabase).**
   - Offers email and password, magic links, Sign in with Apple, and Google.
   - The database knows who is signed in, so its security rules and functions can stop trusting an id sent by the phone. This closes the main hole above.
   - Business owners get an owner role on top of the same sign-in system.
2. **Clerk.** Ready-made sign-in screens and an Expo SDK, and it can plug into Supabase. The trade-off is another vendor, and the cost grows with users.
3. **Firebase Auth, Convex Auth, or Better Auth.** These are the natural picks if the database moves to Firebase, Convex, or our own server.

Either way:

- Apple's App Store guideline 4.8 requires Sign in with Apple, or an equivalent privacy-focused option, in any app that offers Google sign-in.
- Native Apple and Google sign-in will likely need a development build instead of Expo Go.

### Order

The auth work changes the same database functions as the database work. Do `replace-db` first, then build `replace-auth` on top of it.
