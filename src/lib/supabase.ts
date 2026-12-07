// The shared database and accounts (Supabase) for the diner and business apps.
// Loaded first so `localStorage` exists on iOS/Android (see local-storage.ts / .web.ts).
import '@/lib/local-storage';

import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import { AppState, Platform } from 'react-native';

const configuredUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** False until EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY are set in .env.local. */
export const supabaseConfigured = Boolean(configuredUrl && key);

if (!supabaseConfigured) {
  console.warn('[supabase] Missing EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local');
}

/**
 * The local database (`npx supabase start`) listens on this computer. A phone on the same Wi-Fi
 * reaches it through the computer's address, which the dev server already knows. Over the ngrok
 * tunnel the phone can't reach it: point .env.local at chomp-demo for tunnel demos.
 */
function resolveUrl(url: string) {
  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.exec(url);
  if (!local || Platform.OS === 'web') return url;
  const devHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (!devHost || devHost === 'localhost' || devHost === '127.0.0.1') return url;
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(devHost)) {
    console.warn('[supabase] The local database is not reachable over a tunnel. Use chomp-demo in .env.local.');
    return url;
  }
  return url.replace(local[1], devHost);
}

export const supabase = createClient(resolveUrl(configuredUrl ?? 'http://127.0.0.1:54321'), key ?? 'missing-key', {
  auth: {
    // The session (a signed token that renews itself) is kept on the phone.
    storage: globalThis.localStorage,
    storageKey: 'chomp.auth',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Renew the session only while the app is open (native apps have no tab visibility events).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
