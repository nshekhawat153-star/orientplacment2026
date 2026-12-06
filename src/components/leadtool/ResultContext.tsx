"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type Ctx = { value: unknown; seq: number; set: (v: unknown) => void; clear: () => void };
const ResultCtx = createContext<Ctx | null>(null);

/** Lets the form (inside Suspense, because it reads the query string) hand its result to a results section elsewhere on the page. */
export function ResultProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ value: unknown; seq: number }>({ value: null, seq: 0 });
  const set = useCallback((value: unknown) => setState((s) => ({ value, seq: s.seq + 1 })), []);
  const clear = useCallback(() => setState((s) => ({ value: null, seq: s.seq })), []);
  const ctx = useMemo(() => ({ ...state, set, clear }), [state, set, clear]);
  return <ResultCtx.Provider value={ctx}>{children}</ResultCtx.Provider>;
}

export function useResult<T>(): { value: T | null; seq: number; set: (v: T) => void; clear: () => void } {
  const c = useContext(ResultCtx);
  if (!c) throw new Error("useResult must be used inside <ResultProvider>");
  return c as unknown as { value: T | null; seq: number; set: (v: T) => void; clear: () => void };
}
