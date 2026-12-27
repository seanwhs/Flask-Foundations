// Quiz bank tests: schema shape, scoring math, and the audit rule that every
// item carries an answer + rationale (mirrors scripts/audit/check-quiz-bank.mjs).
// MIT License.
import { describe, it, expect } from "vitest";
import { scoreQuiz, type QuizItem } from "../lib/quizzes";
import bankJson from "../../public/content/quizzes.json";

const bank = bankJson as { kind: string; items: QuizItem[] };

describe("quiz bank schema", () => {
  it("is typed as the Flask Foundations quiz bank", () => {
    expect(bank.kind).toBe("flask-foundations-quiz-bank");
  });

  it("every item has 4 options, a valid answer index, and a rationale", () => {
    for (const item of bank.items) {
      expect(item.options.length, item.id).toBe(4);
      expect(item.answerIndex, item.id).toBeGreaterThanOrEqual(0);
      expect(item.answerIndex, item.id).toBeLessThan(4);
      expect(item.rationale?.length ?? 0, item.id).toBeGreaterThan(20);
      expect(["easy", "medium", "hard"], item.id).toContain(item.difficulty);
    }
  });

  it("covers all nine modules", () => {
    const modules = new Set(bank.items.map((i) => i.module));
    for (const expected of ["request-cycle", "routing", "templates", "forms", "data", "structure", "auth", "api", "ship"]) {
      expect(modules.has(expected), expected).toBe(true);
    }
  });
});

describe("scoring", () => {
  const items: QuizItem[] = [
    { id: "q1", module: "x", question: "?", options: ["a", "b", "c", "d"], answerIndex: 1, rationale: "r", difficulty: "easy" },
    { id: "q2", module: "x", question: "?", options: ["a", "b", "c", "d"], answerIndex: 3, rationale: "r", difficulty: "easy" },
  ];

  it("scores 100% when all answers match", () => {
    expect(scoreQuiz(items, { q1: 1, q2: 3 })).toBe(100);
  });

  it("scores 0% on wrong answers", () => {
    expect(scoreQuiz(items, { q1: 0, q2: 0 })).toBe(0);
  });

  it("rounds partial scores", () => {
    expect(scoreQuiz(items, { q1: 1 })).toBe(50);
  });

  it("handles an empty bank defensively", () => {
    expect(scoreQuiz([], {})).toBe(0);
  });
});
