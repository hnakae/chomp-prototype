// Shared database for the diner and business phones (Design C demo).
// Loaded first so `localStorage` exists on iOS/Android (see local-storage.ts / .web.ts).
import '@/lib/local-storage';

import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** False until EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY are set in .env.local. */
export const supabaseConfigured = Boolean(url && key);

if (!supabaseConfigured) {
  console.warn('[supabase] Missing EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local');
}

// The demo has its own accounts table (see supabase/migrations), so Supabase Auth is unused.
export const supabase = createClient(url ?? 'http://127.0.0.1:54321', key ?? 'missing-key', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
