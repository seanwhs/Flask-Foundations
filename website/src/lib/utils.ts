// Portal utilities — MIT License.
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Track visited routes in the mastery tracker. */
export const MASTERY_KEY = "flask-foundations.mastery.v1";

export interface MasteryState {
  visited: string[];
  labsCompleted: string[];
  quizScores: Record<string, number>;
  updatedAt: string;
}

export const emptyMastery = (): MasteryState => ({
  visited: [],
  labsCompleted: [],
  quizScores: {},
  updatedAt: new Date(0).toISOString(),
});
