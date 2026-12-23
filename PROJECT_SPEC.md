# ASL Learning App — MVP Specification (Draft v2)

> Living document. Updated as decisions get made. Anything marked "proposed default" is a recommendation, not locked in — flag it if it doesn't sit right.

---

## 1. Confirmed Scope

| Decision | Choice |
|---|---|
| Target user | Complete beginners — no prior ASL knowledge |
| Builder background | No app development experience — this doc + Claude Code will carry the technical load |
| Platform | Mobile (iOS + Android) |
| Tech stack | React Native + Expo |
| Core MVP mechanic | Mixed letter + word lessons, with an in-lesson recall check, building toward long-term spaced repetition |
| Camera-based sign recognition | Deferred to v2 (see Section 2) |
| Gamification (XP, streaks, leaderboards) | None in MVP — a simple progress bar only |
| Backend | Local-only for MVP; data designed so cloud sync can be added later without a rewrite |
| State management | Plain React built-in tools — no extra library needed for an app this size |

---

## 2. Why Camera Recognition Was Deferred (research summary)

- **Fingerspelling (A–Z) recognition** is technically realistic — hand-tracking + a lightweight on-device classifier reaches high accuracy in published research/demos.
- **Word-level sign recognition** (real ASL vocabulary, not just letters) is a much harder, still actively-researched problem, since signs depend on motion, hand orientation, location, and facial expression — not just a static handshape. Accuracy on standard research benchmarks drops a lot as vocabulary grows.
- All those numbers come from controlled research conditions, not "beginner signing inconsistently into a phone camera" — that real-world gap is unverified.
- **Conclusion:** not attempting recognition in MVP. Worth revisiting fingerspelling recognition specifically for v2.

---

## 3. Curriculum Design

**Structure borrowed from Duolingo (the shape, not the rewards):**
- Curriculum is broken into units, each unit made of short lessons, lessons unlock progressively.
- No XP, no streaks, no leaderboards, no crowns — just a simple visual progress bar so you can see you're moving forward. That's the only "reward" element in MVP.

**Lesson composition:**
- Lessons are **mixed** — combining a few new letters and a few new words together, starting from lesson 1 (not "all letters first, then all words").
- Default lesson size: **~3 new letters + 2 new words per lesson** (your number — used as the working default; easy to tune later).

**Content scope still open:** which actual words/categories to teach (e.g. greetings, family, colors, numbers) and how many total lessons for MVP haven't been decided yet. Not urgent — doesn't block early build work.

---

## 4. The Learning Loop (confirmed mechanic)

For each lesson:

1. **Teach** — show each new letter/word: video or image of the sign + its meaning.
2. **In-lesson check** — later in the same lesson, each new sign reappears as: *"What does this sign mean?"* — shown as **multiple choice** (a few options, not typing).
   - Correct → move on.
   - Incorrect → immediately show the correct answer (no penalty, no score shown).
3. **End-of-lesson review** — anything missed in step 2 is shown one more time before the lesson ends, so you leave having seen the right answer twice.
4. **Long-term repetition** — whether you got a sign right or wrong during the in-lesson check feeds a longer-term schedule:
   - Right → that sign comes back less often over the following days.
   - Wrong → it comes back sooner.
   - This continues until the sign is considered "known."

**Proposed default (open to change):** a sign is marked "known" once you've answered it correctly across a few separate sessions with growing gaps in between (similar in spirit to how flashcard apps like Anki schedule review — not a guess at Duolingo's private algorithm, but a well-documented, transparent method). The exact numbers (how many correct answers, how long the gaps) are a tuning detail we can adjust once it's running — flag now if you'd rather pin this down first.

**Important distinction:** this in-lesson check is *not* a scored/timed quiz — no grade, no time pressure, no pass/fail. It's a "did you actually know it?" check used only to drive scheduling, not to judge you.

---

## 5. Sign Content (images/video)

- **Alphabet:** genuinely free, legally-clear images exist on Wikimedia Commons. Each file's specific license still needs a quick check (most require attribution, which is a one-line credit, not a cost or a blocker).
- **Words/vocabulary:** free, legally-clear images/video are much scarcer beyond the alphabet. These will be placeholders in MVP — real content sourcing for vocabulary is a separate task to pick up later, not something that blocks starting the build.

---

## 6. Explicitly Out of Scope for MVP

- Camera-based sign recognition (any form)
- Cloud accounts / cross-device sync
- Social or community features
- Live tutoring / video calls
- XP, streaks, leaderboards, badges

---

## 7. Draft Screen List

1. Onboarding / welcome
2. Home — shows units/lessons and overall progress bar
3. Lesson screen — teach step → in-lesson check step → end-of-lesson review step
4. Progress / stats (simple — what's "known," what's still being learned)
5. Settings

---

## 8. Technical Architecture

- **Framework:** React Native + Expo (managed workflow)
- **Navigation:** Expo Router (file-based routing) — standard default for new Expo apps
- **Video playback:** `expo-video` (current recommended library; the older `expo-av` was removed in Expo SDK 55)
- **Images:** standard React Native `Image` component — no special library needed
- **Local storage:** `expo-sqlite` — better fit than plain key-value storage here because lesson/sign/progress/review-schedule data is relational, and a SQL structure carries over more cleanly if cloud sync gets added in v2.
- **State management:** plain React (`useState`/`useContext`) — no extra library needed at this scale.

⚠️ Exact current Expo SDK version should be checked at project setup time (`npx expo --version`) rather than assumed from this doc.

---

## 9. Draft Data Model (illustrative, will evolve)

```
Lesson
  id
  unitId
  order

LessonItem            // a letter or word taught in a lesson
  id
  lessonId
  type                // "letter" or "word"
  gloss                // the letter or word itself
  imageUri / videoUri  // placeholder for words; real image for alphabet
  description

ReviewRecord           // drives long-term spaced repetition
  itemId
  lastResult           // correct / incorrect
  lastReviewedAt
  nextDueAt
  consecutiveCorrect    // used to decide when something is "known"
  status                // learning / known
```

---

## 10. Decided (formerly open questions)

1. **Vocabulary scope for first units:** Greetings, numbers, colors.
2. **"Known" threshold:** 3 correct answers in a row across separate sessions (with growing gaps in between), Anki-style.
3. **Multiple-choice options per in-lesson check:** 3 options.

---

## 11. Suggested Build Order

1. Scaffold Expo app + navigation skeleton
2. Set up local data layer (`expo-sqlite`) with a couple of placeholder lessons
3. Build home screen (unit/lesson list + progress bar)
4. Build the lesson screen: teach step → in-lesson check step → end-of-lesson review step
5. Build the long-term review scheduling logic
6. Build progress/stats screen
7. Source real alphabet images from Wikimedia Commons, wire them in
8. Onboarding + settings + basic polish

---

## 12. Session Log / Decisions Made

- **2026-06-20:** Confirmed: 3 multiple-choice options per check; "known" = 3 correct in a row across sessions; first units cover greetings, numbers, colors. Starting Expo scaffold per Section 11 build order.
- **2026-06-20:** Step 1 complete — Expo SDK 56 app scaffolded (TypeScript template), with `expo-router`, `expo-sqlite`, `expo-video` installed and configured. Navigation skeleton built:
  - `app/_layout.tsx` — root stack (tabs group, onboarding, lesson modal)
  - `app/(tabs)/` — Home, Progress, Settings tabs
  - `app/onboarding.tsx` — welcome screen
  - `app/lesson/[id].tsx` — dynamic lesson route (placeholder content)
  - `npx expo-doctor` passes 21/21 checks; `tsc --noEmit` clean.
  - Next: Step 2 — local data layer (`expo-sqlite`) with placeholder lessons, per Section 9's data model.
- **2026-12-23:** App flow and animations built with `react-native-reanimated` and `react-native-gesture-handler`, styled from `design-system/tokens/tokens.json` through `theme.ts`:
  - `app/index.tsx`: launch loader, then the waving character and the Begin button.
  - `app/onboarding.tsx`: three how-it-works slides.
  - `app/sign-up.tsx`: sign up / sign in with email, Google and Apple. Visual only: no account is created and nothing is stored, in line with Section 6.
  - `app/(tabs)/home.tsx`: dashboard (moved from `index.tsx`, because the launch screen now owns `/`).
  - `app/lesson/[id].tsx`: sign cards are a swipeable deck.
  - App name is "3 Hands".
  - All illustrations, including sign images, will come from Flow. This replaces the Wikimedia plan in Section 5. Slots are in `data/images.ts`, prompts in `design-system/flow-prompts.md`. AI-generated hands can be wrong, so each sign image needs a check by someone who knows the sign.
