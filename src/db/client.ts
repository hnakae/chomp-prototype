import * as SQLite from 'expo-sqlite';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { migrate } from './schema';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/** Opens the on-device database once (creating and seeding it on first launch). */
export function getDb() {
  if (!dbPromise) {
    const opening = SQLite.openDatabaseAsync('chomp.db').then(async (db) => {
      await migrate(db);
      return db;
    });
    // Let a later call retry if opening failed.
    opening.catch(() => {
      if (dbPromise === opening) dbPromise = null;
    });
    dbPromise = opening;
  }
  return dbPromise;
}

// --- Change notifications: writes bump a version so every mounted query reloads. ----------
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
 * Runs `load` and re-runs it whenever `key` changes or the database is written to.
 * Keeps showing the previous data while a reload is in flight.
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
        console.warn(`[db] ${key}:`, error);
        if (live) setState((s) => ({ ...s, key, error }));
      },
    );
    return () => {
      live = false;
    };
  }, [key, dbVersion]);

  return { data: state.data, error: state.error, loading: state.key !== key };
}
