// Mastery tracker unit tests: persistence, export/import round-trip, reset.
// MIT License.
import { describe, it, expect, beforeEach } from "vitest";
import {
  loadMastery, saveMastery, markVisited, toggleLab, recordQuizScore,
  exportMasteryJSON, exportMasteryCSV, importMasteryJSON, resetMastery,
} from "../lib/mastery";

beforeEach(() => {
  localStorage.clear();
});

describe("mastery tracker", () => {
  it("returns an empty state for a fresh browser", () => {
    expect(loadMastery()).toEqual({
      visited: [], labsCompleted: [], quizScores: {}, updatedAt: expect.any(String),
    });
  });

  it("records visited routes without duplicates", () => {
    let state = loadMastery();
    state = markVisited(state, "/reader");
    state = markVisited(state, "/game");
    state = markVisited(state, "/reader");
    expect(state.visited).toEqual(["/reader", "/game"]);
  });

  it("toggles labs completed", () => {
    let state = loadMastery();
    state = toggleLab(state, "L5");
    state = toggleLab(state, "L9");
    expect(state.labsCompleted).toEqual(["L5", "L9"]);
    state = toggleLab(state, "L5");
    expect(state.labsCompleted).toEqual(["L9"]);
  });

  it("records quiz scores", () => {
    let state = loadMastery();
    state = recordQuizScore(state, "portal-quiz-bank", 87);
    expect(state.quizScores["portal-quiz-bank"]).toBe(87);
  });

  it("survives a reload (localStorage persistence)", () => {
    let state = loadMastery();
    state = markVisited(state, "/assessments");
    const reloaded = loadMastery();
    expect(reloaded.visited).toEqual(["/assessments"]);
    expect(saveMastery(state).visited).toEqual(["/assessments"]);
  });

  it("exports JSON with the manifest kind and round-trips through import", () => {
    let state = loadMastery();
    state = markVisited(state, "/reader");
    state = toggleLab(state, "L1");
    state = recordQuizScore(state, "quiz", 90);
    const json = exportMasteryJSON(state);
    localStorage.clear();
    const merged = importMasteryJSON(json);
    expect(merged.visited).toEqual(["/reader"]);
    expect(merged.labsCompleted).toEqual(["L1"]);
    expect(merged.quizScores.quiz).toBe(90);
  });

  it("merges imports instead of replacing existing progress", () => {
    let state = loadMastery();
    state = markVisited(state, "/");
    state = recordQuizScore(state, "a", 50);
    // A second device's export:
    const other = loadMastery();
    const json = exportMasteryJSON(markVisited(recordQuizScore(other, "b", 70), "/reader"));
    const merged = importMasteryJSON(json);
    expect(merged.visited).toEqual(["/", "/reader"]);
    expect(merged.quizScores).toEqual({ a: 50, b: 70 });
  });

  it("rejects foreign manifests on import", () => {
    expect(() => importMasteryJSON(JSON.stringify({ kind: "other-thing" }))).toThrow(/Not a Flask Foundations mastery export/);
  });

  it("exports CSV rows for visited/lab/quiz records", () => {
    let state = loadMastery();
    state = markVisited(state, "/game");
    state = toggleLab(state, "L2");
    state = recordQuizScore(state, "quiz", 100);
    const csv = exportMasteryCSV(state);
    const rows = csv.trim().split("\n");
    expect(rows[0]).toBe("type,value,timestamp");
    expect(csv).toContain('"visited","/game"');
    expect(csv).toContain('"lab_completed","L2"');
    expect(csv).toContain('"quiz_score","quiz:100"');
  });

  it("resets to empty", () => {
    let state = loadMastery();
    state = markVisited(state, "/game");
    state = resetMastery();
    expect(loadMastery().visited).toEqual([]);
  });
});
