// Quiz bank type + loader. The bank ships in public/content/quizzes.json;
// the audit script (scripts/audit) verifies every item has answer + rationale.
export interface QuizItem {
  id: string;
  module: string;
  question: string;
  options: string[];
  answerIndex: number;
  rationale: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface QuizBank {
  kind: string;
  version: number;
  items: QuizItem[];
}

export async function loadQuizBank(): Promise<QuizBank> {
  const res = await fetch(`${import.meta.env.BASE_URL}content/quizzes.json`);
  if (!res.ok) throw new Error(`Failed to load quiz bank: ${res.status}`);
  return (await res.json()) as QuizBank;
}

export function scoreQuiz(items: QuizItem[], answers: Record<string, number>): number {
  let correct = 0;
  for (const item of items) {
    if (answers[item.id] === item.answerIndex) correct += 1;
  }
  return items.length ? Math.round((correct / items.length) * 100) : 0;
}
