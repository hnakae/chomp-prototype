# Chomp prototype: what's built

Status as of December 6, 2026, on branch `business-side`. Expo SDK 58, run in Expo Go.

A toggle bar at the top switches between designs A, B and C (plus Web in a browser).

- **Design C is the working demo.** It is the default on phones. It uses Design A's sign-in and branding, Design B's app screens, and a shared online database, so a diner phone and a business phone see each other's actions live.
- **Designs A, B and Web are visual mockups.** Their data is hard-coded in `src/data/mock*.ts`.

## Diner app (Design C)

Tabs: Home · Your Library · Profile.

- **Sign in** with email and password. The demo diner's login is in `src/db/seed.ts`. You stay signed in between launches.
  - The Apple and Google buttons are fake: they sign in as the demo diner.
  - There is no diner sign-up yet.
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
- **Profile:** passes, ratings, Switch to business app, Reset demo data, and Sign out.

## Business app (Design C)

Tabs: Dashboard · Scan · Menu · Profile.

- **Business sign in.** The seeded owner of Copper Comal; the login is in `src/db/seed.ts`.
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
- **Profile:** store details and hours, View public page, Switch to diner app, Reset demo data, and Sign out.

## Shared

- **Live updates between the two phones.** New passes, verifications, ratings and new restaurants appear without refreshing, and some of them show a toast.
- **Seed data:** 12 made-up Salem restaurants. Their dishes overlap, so a food search returns several spots.

## What's real and what's demo-only

Design C is not hard-coded, but it isn't production-ready either.

| Part | What it is today | What's missing for real use |
| --- | --- | --- |
| **Database** | A real hosted Postgres database on Supabase (project `chomp-demo`): 8 tables, a ratings view, about 25 database functions, and live updates. Schema in `supabase/migrations/`, seed in `supabase/seed.sql`. | <ul><li>The data is made up, and Reset demo data wipes it.</li><li>Anyone with the app's public key can read every pass, order and rating, and can call every function.</li><li>One project serves everything: there is no separate development and production database.</li><li>Schema changes are pasted into the Supabase dashboard by hand.</li></ul> |
| **Auth** | The app's own `users` table. Passwords are stored hashed (bcrypt) and checked inside the database. | <ul><li>There is no session or token. The phone remembers the user record and sends the user's id with each request, and the database trusts that id. Anyone could act as any user.</li><li>Apple and Google sign-in are fake.</li><li>No diner sign-up, password reset or email verification.</li><li>Supabase's own Auth is switched off.</li></ul> |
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
