import { lessonItems, lessons, reviewRecords, units } from "./mockData";
import { Language, Lesson, LessonItem, ReviewRecord, Unit } from "./types";

export function getUnitsByLanguage(language: Language): Unit[] {
  return units.filter((u) => u.language === language);
}

export function getLessonsByLanguage(language: Language): Lesson[] {
  return lessons.filter((l) => l.language === language);
}

export function getLessonItemsByLanguage(language: Language): LessonItem[] {
  const lessonIds = new Set(getLessonsByLanguage(language).map((l) => l.id));
  return lessonItems.filter((i) => lessonIds.has(i.lessonId));
}

export function getReviewRecordsByLanguage(language: Language): ReviewRecord[] {
  const itemIds = new Set(getLessonItemsByLanguage(language).map((i) => i.id));
  return reviewRecords.filter((r) => itemIds.has(r.itemId));
}

export function getDueReviewsByLanguage(language: Language, now: Date = new Date()): ReviewRecord[] {
  return getReviewRecordsByLanguage(language).filter(
    (r) => r.nextDueAt !== null && new Date(r.nextDueAt) <= now
  );
}
