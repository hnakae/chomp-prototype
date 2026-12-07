# Database and accounts

Chomp uses Supabase: a Postgres database, accounts (Supabase Auth) and live updates.

| Where | What it's for | Data |
| --- | --- | --- |
| **Local** (Docker on your computer) | Building and testing changes | Demo data, rebuilt on demand |
| **chomp-demo** (Supabase cloud) | Demos, including over the ngrok tunnel | Demo data |
| **Production** (created at launch) | Real users | Starts empty |

Everything about the database lives in `supabase/`:

- `migrations/`: the schema, applied in order. Never edit a migration once it has been pushed; add a new one.
- `seed.sql`: demo data and demo-only helpers (Reset demo data, Test scan). Generated from `src/db/seed.ts` by `npm run seed:sql`. Never run it against production.
- `config.jsonc`: local settings, plus per-project overrides under `remotes`.
- `templates/`: the confirmation and password-reset emails, which carry a 6-digit code.

## How accounts work

- Sign-in is Supabase Auth with email and password. The phone keeps a signed session token that renews itself; every request carries it.
- The database reads the signed-in account from that token (`auth.uid()`). No function takes a user id from the phone.
- `public.profiles` holds each account's name, role (`diner` or `owner`) and, for owners, the restaurant they run.
- Row level security: passes, orders and individual ratings can only be read by the diner and by the owner of that restaurant. Live updates follow the same rules.
- Rating totals stay public. Each dish keeps running totals, so rankings never read individual ratings.
- One account per phone. Switching between the diner and business apps signs you out first.

## Local database

You need Docker Desktop running. The first start downloads several GB of images.

```bash
npx supabase start      # start (prints the local URL and keys)
npx supabase db reset   # rebuild from migrations + seed.sql
npx supabase stop       # stop (data is kept)
npm run test:auth       # check every account flow and refusal (local only)
```

- Mailpit at http://127.0.0.1:54324 catches every email (codes for sign-up and password reset).
- The Studio at http://127.0.0.1:54323 lets you browse tables.
- Email confirmation is on locally, so you can test the code screens.
- Changes to `config.jsonc` need `npx supabase stop` and `npx supabase start` to take effect.

### Pointing the app at the local database

In `.env.local`, set `EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the publishable key from `npx supabase status`. Restart `npx expo start`.

- The browser and a phone on the same Wi-Fi both work. The app swaps `127.0.0.1` for your computer's address on the phone.
- The ngrok tunnel does not work with the local database. For tunnel demos, point `.env.local` back at chomp-demo.

## Changing the schema

1. Add a migration: `npx supabase migration new <what-it-does>`, then write the SQL.
2. If the demo data changes, edit `src/db/seed.ts` and run `npm run seed:sql`.
3. `npx supabase db reset`, then `npm run test:auth`.
4. Push to chomp-demo (below) when the app code that needs it is ready.

## Pushing to chomp-demo

This version of the CLI targets the local database unless a command says `--remote`.

```bash
npx supabase login                                     # once per computer (opens the browser)
npx supabase link --project-ref bkpnnfwxfzytsubptmek   # once (asks for the database password)
npx supabase db push --remote --include-seed --dry-run # preview
npx supabase db push --remote --include-seed           # new migrations, then fresh demo data
npx supabase config diff --remote                      # preview auth settings
npx supabase config push --remote                      # auth settings, mail service, email templates
```

- `db push --include-seed` resets the demo data: every pass, rating and signed-up account is removed. The 2 demo accounts (one diner, one business) and 12 restaurants come back the same.
- `config push` applies the `remotes.chomp-demo` overrides in `config.jsonc`:
  - sign-up confirms the email with a 6-digit code;
  - the codes are sent through Chomp's Gmail account (SMTP);
  - chomp-demo's own pooler, MFA and storage settings stay as they are.
- **The Gmail login lives in `supabase/.env.local`** (`CHOMP_SMTP_USER`, `CHOMP_SMTP_PASS`, a Google app password). That file is gitignored. `config push` needs it, so each computer that pushes needs its own copy.
- Without custom SMTP, Supabase's built-in mailer refuses custom email templates on the free plan, only reaches the Supabase team's own addresses, and sends at most 2 emails an hour.
- Gmail allows roughly 500 emails a day. Supabase is capped at 30 code emails an hour, and one per person per minute.
- After a push, older copies of the app (other branches) stop working against chomp-demo.
- History: chomp-demo's first schema was pasted into the dashboard by hand. On 2026-12-07 it was marked as applied (`migration repair`) before the first CLI push.

## Production checklist (at launch)

- [ ] Create the project, ideally on a paid plan (free projects pause when idle and have no backups).
- [ ] Add it under `remotes` in `config.jsonc` with email confirmation on.
- [ ] Set up a mail service (Resend, Postmark, AWS SES…) as custom SMTP, and raise the email rate limit. This also unlocks the custom code-only email templates (`npx supabase config push --remote=<production>`).
- [ ] Turn on leaked-password protection (Supabase checks new passwords against known breaches; flagged by Supabase's security checks).
- [ ] `npx supabase db push --remote=<production>` without `--include-seed`. Production must never get `seed.sql`.
- [ ] Hide the demo-only buttons (Reset demo data, Test scan) in production builds.
- [ ] Production URL and key in EAS environment variables, not `.env.local`.
- [ ] Apple and Google sign-in with a development build. Apple requires Sign in with Apple when Google sign-in is offered.
