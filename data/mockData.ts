import { Lesson, LessonItem, ReviewRecord, Unit } from "./types";

export const units: Unit[] = [
  {
    id: "unit-1",
    order: 1,
    title: "Greetings",
    description: "Say hello and introduce yourself",
    lessonIds: ["lesson-1", "lesson-2"],
  },
  {
    id: "unit-2",
    order: 2,
    title: "Numbers",
    description: "Count from 1 to 10",
    lessonIds: ["lesson-3"],
  },
  {
    id: "unit-3",
    order: 3,
    title: "Colors",
    description: "Name common colors",
    lessonIds: ["lesson-4"],
  },
];

export const lessons: Lesson[] = [
  {
    id: "lesson-1",
    unitId: "unit-1",
    order: 1,
    title: "A, B, C + Hello, Please",
    itemIds: ["item-a", "item-b", "item-c", "item-hello", "item-please"],
  },
  {
    id: "lesson-2",
    unitId: "unit-1",
    order: 2,
    title: "D, E, F + Thank You, Sorry",
    itemIds: ["item-d", "item-e", "item-f", "item-thankyou", "item-sorry"],
  },
  {
    id: "lesson-3",
    unitId: "unit-2",
    order: 1,
    title: "G, H, I + One, Two",
    itemIds: ["item-g", "item-h", "item-i", "item-one", "item-two"],
  },
  {
    id: "lesson-4",
    unitId: "unit-3",
    order: 1,
    title: "J, K, L + Red, Blue",
    itemIds: ["item-j", "item-k", "item-l", "item-red", "item-blue"],
  },
];

export const lessonItems: LessonItem[] = [
  { id: "item-a", lessonId: "lesson-1", type: "letter", gloss: "A", description: "The letter A" },
  { id: "item-b", lessonId: "lesson-1", type: "letter", gloss: "B", description: "The letter B" },
  { id: "item-c", lessonId: "lesson-1", type: "letter", gloss: "C", description: "The letter C" },
  { id: "item-hello", lessonId: "lesson-1", type: "word", gloss: "Hello", description: "A greeting" },
  { id: "item-please", lessonId: "lesson-1", type: "word", gloss: "Please", description: "A polite request" },

  { id: "item-d", lessonId: "lesson-2", type: "letter", gloss: "D", description: "The letter D" },
  { id: "item-e", lessonId: "lesson-2", type: "letter", gloss: "E", description: "The letter E" },
  { id: "item-f", lessonId: "lesson-2", type: "letter", gloss: "F", description: "The letter F" },
  { id: "item-thankyou", lessonId: "lesson-2", type: "word", gloss: "Thank You", description: "Expressing gratitude" },
  { id: "item-sorry", lessonId: "lesson-2", type: "word", gloss: "Sorry", description: "An apology" },

  { id: "item-g", lessonId: "lesson-3", type: "letter", gloss: "G", description: "The letter G" },
  { id: "item-h", lessonId: "lesson-3", type: "letter", gloss: "H", description: "The letter H" },
  { id: "item-i", lessonId: "lesson-3", type: "letter", gloss: "I", description: "The letter I" },
  { id: "item-one", lessonId: "lesson-3", type: "word", gloss: "One", description: "The number 1" },
  { id: "item-two", lessonId: "lesson-3", type: "word", gloss: "Two", description: "The number 2" },

  { id: "item-j", lessonId: "lesson-4", type: "letter", gloss: "J", description: "The letter J" },
  { id: "item-k", lessonId: "lesson-4", type: "letter", gloss: "K", description: "The letter K" },
  { id: "item-l", lessonId: "lesson-4", type: "letter", gloss: "L", description: "The letter L" },
  { id: "item-red", lessonId: "lesson-4", type: "word", gloss: "Red", description: "The color red" },
  { id: "item-blue", lessonId: "lesson-4", type: "word", gloss: "Blue", description: "The color blue" },
];

export const reviewRecords: ReviewRecord[] = lessonItems.map((item) => ({
  itemId: item.id,
  lastResult: null,
  lastReviewedAt: null,
  nextDueAt: null,
  consecutiveCorrect: 0,
  status: "learning",
}));
