# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.


Design C is built and the full user flow works end to end in Chrome, using the same SQLite database code the phone will run. I couldn't test on an iPhone from Windows, so your Expo Go run-through tonight is the one check left.

What's built

Toggle: now A | B | C (plus Web in the browser), and C is the default on the phone. A and B are unchanged.
Design C screens: sign-in, sign-up and the logo come from Design A. The home feed (🥑 + "Chomp"), profile, restaurant page and tab bar come from Design B.
Sign-in: a seeded demo account, checked against the on-device database, and you stay signed in between launches. Apple/Google sign in as the same demo user. The login is in seed.ts.
Dish search: tap the home search bar. Suggestions come from real menu items ("al pa" → Al Pastor Tacos · 4 spots), and picking one ranks that dish across restaurants. Each row shows open/closed status, today's hours, address with Directions (opens Apple Maps), and Get QR pass. The #1 is labeled "Top rated".
Places search: type a restaurant name to open its page, with the weekly hours and its menu ranked by rating.
QR pass → Test → review:
The pass appears under My Chomp Passes on Profile.
Test simulates the restaurant scanning it. Your planned dish is pre-ticked and you tick anything else bought, then tap Verify.
You then rate every verified item with stars and an optional note. Ratings save to the database and update rankings immediately.
The pass then shows "Reviewed ✓".
Reset demo data on Profile clears passes and ratings so you can rehearse again.
Seed data: 12 fictional Salem restaurants with dishes that overlap, so dish searches return several spots.
What I tested

In Chrome I covered:
a wrong password being rejected, then signing in
autocomplete and the ranked results
saving passes and opening the simulated scan with 3 items ticked
rating them: Al Pastor went from 212 to 213 ratings, with a "You rated 5★" chip
a full page reload keeping the sign-in and all data
guest sign-in from Get QR pass, then Reset
A QR code taken from the screen decodes correctly.
Unit checks on the opening-hours logic pass, including late-night places and closed days.
Typecheck and lint are clean, expo-doctor passes 20/20, and the iOS bundle compiles.
I fixed two issues along the way: a brief flash after submitting ratings, and toast and Reset-confirm timings that were too short for a live demo.
The recording is chomp_design_c_user_flow.gif in your Chrome Downloads folder.
Before tomorrow

Check that Expo Go on your iPhone supports SDK 58.
Run npx expo start (or --tunnel if Wi-Fi is unreliable), scan the code, and walk the flow once. That's also when you'll first see the native icons and the scan sheet.
Food photos load from the internet, so open each screen once beforehand to cache them.
Open/closed status uses the real time. On a Wednesday-morning demo, Copper Comal (the #1 Al Pastor spot, open 9 AM–9 PM) will show as open.
Choices I made that you may want to change

The tab label still says "Home"; only the header says "Chomp".
In Design C, the business profile uses Design B for now, until we do the business side.
The restaurant names are made up. Tell me if one turns out to match a real Salem business.
Nothing is committed yet.
When you're ready for the business side, the simulated scan screen (pass-verify.tsx) is the piece the real business scanner can reuse. If the diner and the business will be on two different phones, we'll need to move from on-device SQLite to a cloud database.


###

Here's the full business-side plan for you to check before I build anything.

1. Shared database (Supabase)
Your one step: connect Supabase in claude.ai → Settings → Connectors. It isn't connected yet.
What I set up then: a free project called chomp-demo (US West region), the tables, and the same 12 Salem restaurants and seeded accounts. Both phones read and write this one database.
Screens barely change. Only the layer that saves and loads data is swapped.
Multi-step actions run as one database step, so they can't half-finish. That covers verify purchase, submit ratings, create restaurant and reset demo.
Live updates: each phone listens for changes. A saved pass appears on the business phone straight away, and a verification flips the diner's pass.
Sign-in: passwords are stored hashed in the database and are never readable by the app. Each phone only remembers who is signed in, with a separate diner slot and business slot.
The database key goes in .env.local, which git already ignores. Supabase's own guide says this public key is safe to ship in an app.
Caveat: security is demo-level. Anyone who has the key could add ratings. The data is all made up, so I'd accept that for now.
2. Business screens
Business Sign In (A design). A real check against the seeded Copper Comal owner; the login is in the seed file, as with the diner. A wrong password shows an error.

Create a free page (A design, 4 steps), now saving:

Step 1, details: adds owner email and password fields, because the new owner needs a login.
Step 2, photos: you choose a cover from stock food photos.
Step 3, hours: day toggles, and tapping a time changes it.
Step 4, menu: the items you add are saved.
Launch My Page!: you land on the new dashboard, and the restaurant appears live in search on the diner's phone.
Business tabs (B design): Dashboard · Scan · Menu · Profile

Dashboard:
B owner-view header ("Live on Chomp").
Stats: average rating, number of ratings, verified visits, passes waiting.
Live Waiting to verify list.
Live Recent ratings list.
"Post a Quick Update" and the posts are hidden.
Scan:
Camera QR scanner, plus Enter code instead.
A pass for another restaurant says so clearly, and an already-used pass shows "Already verified".
Verify: reuses today's "What did they buy?" screen. After Verify purchase, it confirms with "Alex can now rate 3 items".
Menu: dishes ranked by rating, e.g. "★4.8 · 212 ratings · #1 of 4 in Salem".
Profile: store details and hours, View public page, Switch to diner, Reset demo data, and Sign out.
3. Diner-side changes
When the business verifies, a toast says "Copper Comal verified your purchase: rate 3 items", and the pass changes to Rate your order.
Test becomes Test scan (no business phone).
The profile gets a Switch to business row.
Designs A and B stay unchanged.
4. Running it on Discord
You run npx expo start --tunnel and send the link to the other person, who opens it in Expo Go.
The data goes straight to Supabase, so the tunnel only delivers the app itself.
The business person scans the diner's QR from your screen share. The waiting list and the code field are there as backups.
5. New packages and checks
New packages: @supabase/supabase-js and expo-camera. Both work in Expo Go on SDK 58, and the camera needs a permission message in app.json. The on-phone database goes away; expo-sqlite stays only to remember sign-ins.
My checks:
typecheck, lint, expo-doctor and an iOS build check;
each database function tested directly;
the whole diner ↔ business loop in two Chrome windows, including the live updates.
What I can't check: the camera scan on a real iPhone. That one is yours to try.
Before I start
Safety net (recommended): first I commit today's working diner flow on main, then build all of this on a new branch, business-side. If anything goes wrong before your demo, main still has the version that works now.

Reply approve and tell me whether to do the commit and branch, or tell me what to change. Then connect Supabase and let me know once it's done.