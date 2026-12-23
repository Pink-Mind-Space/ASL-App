import { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { lessons, lessonItems } from "../../data/mockData";
import { LessonItem } from "../../data/types";

type Phase = "teach" | "check" | "review" | "done";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(correct: LessonItem, pool: LessonItem[]): string[] {
  const distractors = shuffle(pool.filter((i) => i.id !== correct.id)).slice(0, 2);
  return shuffle([correct.gloss, ...distractors.map((d) => d.gloss)]);
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = lessons.find((l) => l.id === id);
  const items = useMemo(
    () => (lesson ? lesson.itemIds.map((iid) => lessonItems.find((i) => i.id === iid)!).filter(Boolean) : []),
    [lesson]
  );

  const [phase, setPhase] = useState<Phase>("teach");
  const [stepIndex, setStepIndex] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  if (!lesson) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.title}>Lesson not found</Text>
          <Pressable style={styles.primaryButton} onPress={() => router.back()}>
            <Text style={styles.primaryButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const reviewItems = items.filter((i) => missedIds.includes(i.id));

  const advanceTeach = () => {
    if (stepIndex + 1 < items.length) {
      setStepIndex(stepIndex + 1);
    } else {
      setStepIndex(0);
      setPhase("check");
    }
  };

  const answerCheck = (gloss: string) => {
    if (selected) return;
    setSelected(gloss);
    const current = items[stepIndex];
    const correct = gloss === current.gloss;
    if (!correct) {
      setMissedIds((prev) => [...prev, current.id]);
    }
  };

  const advanceCheck = () => {
    setSelected(null);
    if (stepIndex + 1 < items.length) {
      setStepIndex(stepIndex + 1);
    } else {
      setStepIndex(0);
      setPhase(missedIds.length > 0 ? "review" : "done");
    }
  };

  const advanceReview = () => {
    if (stepIndex + 1 < reviewItems.length) {
      setStepIndex(stepIndex + 1);
    } else {
      setPhase("done");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.closeButton}>Close</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{lesson.title}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {phase === "teach" && (
          <TeachStep item={items[stepIndex]} onNext={advanceTeach} stepIndex={stepIndex} total={items.length} />
        )}

        {phase === "check" && (
          <CheckStep
            item={items[stepIndex]}
            options={buildOptions(items[stepIndex], items)}
            selected={selected}
            onSelect={answerCheck}
            onNext={advanceCheck}
            stepIndex={stepIndex}
            total={items.length}
          />
        )}

        {phase === "review" && (
          <ReviewStep item={reviewItems[stepIndex]} onNext={advanceReview} stepIndex={stepIndex} total={reviewItems.length} />
        )}

        {phase === "done" && <DoneStep missedCount={missedIds.length} totalCount={items.length} />}
      </ScrollView>
    </SafeAreaView>
  );
}

function TeachStep({
  item,
  onNext,
  stepIndex,
  total,
}: {
  item: LessonItem;
  onNext: () => void;
  stepIndex: number;
  total: number;
}) {
  return (
    <View style={styles.stepBlock}>
      <Text style={styles.stepLabel}>
        Teach {stepIndex + 1} / {total}
      </Text>
      <View style={styles.signCard}>
        <Text style={styles.signGloss}>{item.gloss}</Text>
        <Text style={styles.signDescription}>{item.description}</Text>
        <View style={styles.signTypeBadge}>
          <Text style={styles.signTypeBadgeText}>{item.type === "letter" ? "Letter" : "Word"}</Text>
        </View>
      </View>
      <Pressable style={styles.primaryButton} onPress={onNext}>
        <Text style={styles.primaryButtonText}>Next</Text>
      </Pressable>
    </View>
  );
}

function CheckStep({
  item,
  options,
  selected,
  onSelect,
  onNext,
  stepIndex,
  total,
}: {
  item: LessonItem;
  options: string[];
  selected: string | null;
  onSelect: (gloss: string) => void;
  onNext: () => void;
  stepIndex: number;
  total: number;
}) {
  return (
    <View style={styles.stepBlock}>
      <Text style={styles.stepLabel}>
        Check {stepIndex + 1} / {total}
      </Text>
      <View style={styles.signCard}>
        <Text style={styles.checkPrompt}>What does this sign mean?</Text>
        <Text style={styles.signGloss}>{item.type === "letter" ? `Letter "${item.gloss}"` : "?"}</Text>
      </View>

      {options.map((option) => {
        const isSelected = selected === option;
        const isCorrectAnswer = option === item.gloss;
        const showState = selected !== null;
        return (
          <Pressable
            key={option}
            style={[
              styles.optionRow,
              showState && isCorrectAnswer && styles.optionCorrect,
              showState && isSelected && !isCorrectAnswer && styles.optionIncorrect,
            ]}
            onPress={() => onSelect(option)}
          >
            <Text style={styles.optionText}>{option}</Text>
          </Pressable>
        );
      })}

      {selected !== null && (
        <Pressable style={styles.primaryButton} onPress={onNext}>
          <Text style={styles.primaryButtonText}>Next</Text>
        </Pressable>
      )}
    </View>
  );
}

function ReviewStep({
  item,
  onNext,
  stepIndex,
  total,
}: {
  item: LessonItem;
  onNext: () => void;
  stepIndex: number;
  total: number;
}) {
  return (
    <View style={styles.stepBlock}>
      <Text style={styles.stepLabel}>
        Review {stepIndex + 1} / {total}
      </Text>
      <View style={styles.signCard}>
        <Text style={styles.signGloss}>{item.gloss}</Text>
        <Text style={styles.signDescription}>{item.description}</Text>
      </View>
      <Pressable style={styles.primaryButton} onPress={onNext}>
        <Text style={styles.primaryButtonText}>Next</Text>
      </Pressable>
    </View>
  );
}

function DoneStep({ missedCount, totalCount }: { missedCount: number; totalCount: number }) {
  return (
    <View style={styles.stepBlock}>
      <Text style={styles.doneTitle}>Lesson Complete</Text>
      <Text style={styles.doneSubtitle}>
        {totalCount - missedCount} / {totalCount} correct on the first try
      </Text>
      <Pressable style={styles.primaryButton} onPress={() => router.replace("/(tabs)")}>
        <Text style={styles.primaryButtonText}>Back to Home</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 16,
  },
  closeButton: { fontSize: 15, color: "#2D6A4F", fontWeight: "600" },
  headerTitle: { fontSize: 15, fontWeight: "600", color: "#333" },
  container: { padding: 20, paddingBottom: 40, flexGrow: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  stepBlock: { flex: 1 },
  stepLabel: { fontSize: 13, color: "#999", marginBottom: 16, textAlign: "center" },
  signCard: {
    backgroundColor: "#F7F8F7",
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
    marginBottom: 24,
  },
  signGloss: { fontSize: 32, fontWeight: "700", marginBottom: 8, textAlign: "center" },
  signDescription: { fontSize: 14, color: "#666", textAlign: "center" },
  signTypeBadge: {
    marginTop: 14,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#E6F4EC",
  },
  signTypeBadgeText: { fontSize: 12, color: "#2D6A4F", fontWeight: "600" },
  checkPrompt: { fontSize: 15, color: "#666", marginBottom: 12, textAlign: "center" },
  optionRow: {
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: "#F7F8F7",
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  optionText: { fontSize: 16, fontWeight: "500" },
  optionCorrect: { borderColor: "#2D6A4F", backgroundColor: "#E6F4EC" },
  optionIncorrect: { borderColor: "#C0392B", backgroundColor: "#FBEAE8" },
  primaryButton: {
    backgroundColor: "#2D6A4F",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: "auto",
  },
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 16 },
  doneTitle: { fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 8, marginTop: 60 },
  doneSubtitle: { fontSize: 15, color: "#666", textAlign: "center", marginBottom: 40 },
});
