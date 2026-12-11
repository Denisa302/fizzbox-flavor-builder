import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { addCan, fitToSize, removeCan, type BoxSize } from "./flavors";

type BoxState = { size: BoxSize; items: Record<string, number> };
type BoxCtx = BoxState & {
  setSize: (s: BoxSize) => void;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const Ctx = createContext<BoxCtx | null>(null);
const KEY = "fizzbox-box";

export function BoxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BoxState>({ size: 12, items: {} });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw) as BoxState);
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  const value: BoxCtx = {
    ...state,
    setSize: (size) => setState((s) => ({ size, items: fitToSize(s.items, size) })),
    add: (id) => setState((s) => ({ ...s, items: addCan(s.items, id, s.size) })),
    remove: (id) => setState((s) => ({ ...s, items: removeCan(s.items, id) })),
    clear: () => setState((s) => ({ ...s, items: {} })),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBox() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBox outside BoxProvider");
  return c;
}
