import { createContext, useContext, type ComponentType, type ReactNode } from 'react';

/**
 * A and B are the two original mobile designs. C is the app: Design A for sign-in/sign-up and the
 * brand (avocado + "chomp"), Design B for the home feed (titled "Chomp"), profile and navigation,
 * plus the working search / QR pass / review flow. W is the desktop web design.
 *
 * The A/B/C/Web switcher bar was removed on 2026-12-12, so the app always shows Design C. The
 * A, B and W screens are still in the code as references but nothing shows them.
 */
export type Design = 'A' | 'B' | 'C' | 'W';

const DESIGN: Design = 'C';

const DesignContext = createContext<{ design: Design }>({ design: DESIGN });

export function DesignProvider({ children }: { children: ReactNode }) {
  return <DesignContext.Provider value={{ design: DESIGN }}>{children}</DesignContext.Provider>;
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
