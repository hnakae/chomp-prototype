import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { supabase, supabaseConfigured } from '@/lib/supabase';

/** Calls a database function (see supabase/migrations) and returns its JSON result. */
export async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!supabaseConfigured) throw new Error('The shared database isn’t set up yet (.env.local).');
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message || 'Something went wrong. Try again.');
  return data as T;
}

// --- Change notifications ------------------------------------------------------------------
// Local writes and live updates from the other phone bump a version so every mounted query
// reloads.
let version = 0;
const listeners = new Set<() => void>();

export function notifyDbChanged() {
  version += 1;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Runs `load` and re-runs it whenever `key` changes or the database changes (here or on the
 * other phone). Keeps showing the previous data while a reload is in flight.
 */
export function useDbQuery<T>(key: string, load: () => Promise<T>) {
  const dbVersion = useSyncExternalStore(subscribe, () => version, () => version);
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  const [state, setState] = useState<{ key: string | null; data?: T; error?: Error }>({ key: null });

  useEffect(() => {
    let live = true;
    loadRef.current().then(
      (data) => live && setState({ key, data }),
      (error: Error) => {
        console.warn(`[db] ${key}:`, error.message);
        if (live) setState((s) => ({ ...s, key, error }));
      },
    );
    return () => {
      live = false;
    };
  }, [key, dbVersion]);

  return { data: state.data, error: state.error, loading: state.key !== key };
}
