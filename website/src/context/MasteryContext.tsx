// Mastery tracker context — wraps lib/mastery.ts for React use.
// MIT License.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  loadMastery, markVisited, toggleLab, recordQuizScore,
  exportMasteryJSON, exportMasteryCSV, importMasteryJSON, resetMastery,
  type MasteryState,
} from "../lib/mastery";

interface MasteryContextValue {
  mastery: MasteryState;
  visit: (path: string) => void;
  toggleLabDone: (labId: string) => void;
  recordScore: (quizId: string, score: number) => void;
  exportJSON: () => string;
  exportCSV: () => string;
  importJSON: (json: string) => void;
  reset: () => void;
}

const MasteryContext = createContext<MasteryContextValue | null>(null);

export function MasteryProvider({ children }: { children: ReactNode }) {
  const [mastery, setMastery] = useState<MasteryState>(() => loadMastery());

  const value = useMemo<MasteryContextValue>(() => ({
    mastery,
    visit: (path) => setMastery((s) => markVisited(s, path)),
    toggleLabDone: (labId) => setMastery((s) => toggleLab(s, labId)),
    recordScore: (quizId, score) => setMastery((s) => recordQuizScore(s, quizId, score)),
    exportJSON: () => exportMasteryJSON(mastery),
    exportCSV: () => exportMasteryCSV(mastery),
    importJSON: (json) => setMastery(importMasteryJSON(json)),
    reset: () => setMastery(resetMastery()),
  }), [mastery]);

  return <MasteryContext.Provider value={value}>{children}</MasteryContext.Provider>;
}

export function useMastery(): MasteryContextValue {
  const ctx = useContext(MasteryContext);
  if (!ctx) throw new Error("useMastery must be used inside <MasteryProvider>");
  return ctx;
}

export function downloadText(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
