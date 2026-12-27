// Rigor toggle context — persisted (Applied / Analytical / Deep-Dive).
// MIT License. Mirrors the badges used in the main book.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type RigorLevel = "applied" | "analytical" | "deep";

const KEY = "flask-foundations.rigor.v1";
const ORDER: RigorLevel[] = ["applied", "analytical", "deep"];

interface RigorContextValue {
  rigor: RigorLevel;
  setRigor: (level: RigorLevel) => void;
  /** Sections at this level or below are visible. */
  visible: (level: RigorLevel) => boolean;
}

const RigorContext = createContext<RigorContextValue | null>(null);

function loadRigor(): RigorLevel {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw && (ORDER as string[]).includes(raw)) return raw as RigorLevel;
  } catch {
    // storage unavailable — fall through to default
  }
  return "applied";
}

export function RigorProvider({ children }: { children: ReactNode }) {
  const [rigor, setRigorState] = useState<RigorLevel>(loadRigor);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, rigor);
    } catch {
      // storage unavailable — toggles remain session-local
    }
  }, [rigor]);

  const value: RigorContextValue = {
    rigor,
    setRigor: setRigorState,
    visible: (level) => ORDER.indexOf(level) <= ORDER.indexOf(rigor),
  };

  return <RigorContext.Provider value={value}>{children}</RigorContext.Provider>;
}

export function useRigor(): RigorContextValue {
  const ctx = useContext(RigorContext);
  if (!ctx) throw new Error("useRigor must be used inside <RigorProvider>");
  return ctx;
}
