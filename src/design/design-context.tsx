import { createContext, useContext, useSyncExternalStore, type ComponentType, type ReactNode } from 'react';

/**
 * A and B are the two original mobile designs. C is the demo build that mixes them: Design A
 * for sign-in/sign-up and the brand (avocado + "chomp"), Design B for the home feed (titled
 * "Chomp"), profile and navigation, plus the working search / QR pass / review flow.
 * W is the desktop web design (web only).
 */
export type Design = 'A' | 'B' | 'C' | 'W';

// --- Tiny store for the chosen design. On web it's also saved to localStorage so it
// survives page reloads; on native it lives in memory, so every launch starts on Design C.
const STORAGE_KEY = 'chomp.design';
const listeners = new Set<() => void>();
const storage = process.env.EXPO_OS === 'web' ? globalThis.localStorage : undefined;

function readStored(): Design | null {
  try {
    const v = storage?.getItem(STORAGE_KEY);
    return v === 'A' || v === 'B' || v === 'C' || v === 'W' ? v : null;
  } catch {
    return null;
  }
}

let current: Design = readStored() ?? 'C';

function setDesign(d: Design) {
  current = d;
  try {
    storage?.setItem(STORAGE_KEY, d);
  } catch {
    // storage unavailable (private mode) — keep it in memory only
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const DesignContext = createContext<{ design: Design; setDesign: (d: Design) => void }>({
  design: 'C',
  setDesign,
});

export function DesignProvider({ children }: { children: ReactNode }) {
  // The server snapshot is always 'C', so server-rendered HTML hydrates cleanly;
  // React then switches to the saved value on the client.
  const design = useSyncExternalStore(subscribe, () => current, () => 'C' as Design);
  return <DesignContext.Provider value={{ design, setDesign }}>{children}</DesignContext.Provider>;
}

export const useDesign = () => useContext(DesignContext);

/** Builds a route component that renders the Design A, B, C, or Web version of a screen. */
export function designScreen(A: ComponentType, B: ComponentType, W: ComponentType, C: ComponentType) {
  return function DesignScreen() {
    const { design } = useDesign();
    if (design === 'W') return <W />;
    if (design === 'C') return <C />;
    return design === 'A' ? <A /> : <B />;
  };
}
