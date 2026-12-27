// Mastery tracker — localStorage persistence with export/import/reset.
// MIT License. Part of the Flask Foundations portal.
import { emptyMastery } from "./utils";

export type { MasteryState } from "./utils";
import type { MasteryState } from "./utils";

const KEY = "flask-foundations.mastery.v1";

export function loadMastery(): MasteryState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyMastery();
    const parsed = JSON.parse(raw) as MasteryState;
    return {
      visited: Array.isArray(parsed.visited) ? parsed.visited : [],
      labsCompleted: Array.isArray(parsed.labsCompleted) ? parsed.labsCompleted : [],
      quizScores: parsed.quizScores && typeof parsed.quizScores === "object" ? parsed.quizScores : {},
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date(0).toISOString(),
    };
  } catch {
    return emptyMastery();
  }
}

export function saveMastery(state: MasteryState): MasteryState {
  const next: MasteryState = { ...state, updatedAt: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function markVisited(state: MasteryState, path: string): MasteryState {
  if (state.visited.includes(path)) return state;
  return saveMastery({ ...state, visited: [...state.visited, path] });
}

export function toggleLab(state: MasteryState, labId: string): MasteryState {
  const labs = state.labsCompleted.includes(labId)
    ? state.labsCompleted.filter((id) => id !== labId)
    : [...state.labsCompleted, labId];
  return saveMastery({ ...state, labsCompleted: labs });
}

export function recordQuizScore(state: MasteryState, quizId: string, score: number): MasteryState {
  return saveMastery({
    ...state,
    quizScores: { ...state.quizScores, [quizId]: score },
  });
}

/** Export the tracker as a JSON string. */
export function exportMasteryJSON(state: MasteryState): string {
  return JSON.stringify(
    {
      kind: "flask-foundations-mastery",
      version: 1,
      exportedAt: new Date().toISOString(),
      ...state,
    },
    null,
    2
  );
}

/** Export the tracker as CSV: visited, labsCompleted and quizScores rows. */
export function exportMasteryCSV(state: MasteryState): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = ["type,value,timestamp"];
  for (const v of state.visited) lines.push(`${esc("visited")},${esc(v)},${esc(state.updatedAt)}`);
  for (const l of state.labsCompleted) lines.push(`${esc("lab_completed")},${esc(l)},${esc(state.updatedAt)}`);
  for (const [quiz, score] of Object.entries(state.quizScores)) {
    lines.push(`${esc("quiz_score")},${esc(`${quiz}:${score}`)},${esc(state.updatedAt)}`);
  }
  return lines.join("\n") + "\n";
}

/** Import a previously exported JSON payload; returns the merged state. */
export function importMasteryJSON(json: string): MasteryState {
  const parsed = JSON.parse(json) as Partial<MasteryState> & { kind?: string };
  if (parsed.kind !== "flask-foundations-mastery") {
    throw new Error("Not a Flask Foundations mastery export.");
  }
  const current = loadMastery();
  const merged: MasteryState = {
    visited: Array.from(new Set([...current.visited, ...(parsed.visited ?? [])])),
    labsCompleted: Array.from(new Set([...current.labsCompleted, ...(parsed.labsCompleted ?? [])])),
    quizScores: { ...current.quizScores, ...(parsed.quizScores ?? {}) },
    updatedAt: new Date().toISOString(),
  };
  return saveMastery(merged);
}

export function resetMastery(): MasteryState {
  const fresh = emptyMastery();
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}
