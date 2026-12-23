export type Language = "ASL" | "CSL" | "IPSL";

export const LANGUAGES: Language[] = ["ASL", "CSL", "IPSL"];

export type LessonItemType = "letter" | "word";

export interface LessonItem {
  id: string;
  lessonId: string;
  type: LessonItemType;
  gloss: string;
  imageUri?: string;
  description: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  language: Language;
  order: number;
  title: string;
  itemIds: string[];
}

export interface Unit {
  id: string;
  language: Language;
  order: number;
  title: string;
  description: string;
  lessonIds: string[];
}

export type ReviewStatus = "learning" | "known";

export interface ReviewRecord {
  itemId: string;
  lastResult: "correct" | "incorrect" | null;
  lastReviewedAt: string | null;
  nextDueAt: string | null;
  consecutiveCorrect: number;
  status: ReviewStatus;
}
