import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { router, useLocalSearchParams } from "expo-router";
import Animated, { FadeInDown, FadeInRight, FadeOutLeft, ZoomIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "../../components/Button";
import { SignCard } from "../../components/SignCard";
import { SwipeDeck } from "../../components/SwipeDeck";
import { lessonItems, lessons } from "../../data/mockData";
import { LessonItem } from "../../data/types";
import { color, cycleColor, font, radius, space } from "../../theme";

type Phase = "teach" | "check" | "review" | "done";

const PHASE_TITLE: Record<Phase, string> = {
  teach: "Swipe through the signs",
  check: "What does this sign mean?",
  review: "One more look",
  done: "",
};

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
  const items = useMemo(() => lessonItems.filter((i) => i.lessonId === id), [id]);

  const [phase, setPhase] = useState<Phase>("teach");
  const [checkIndex, setCheckIndex] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);

  const close = () => (router.canGoBack() ? router.back() : router.replace("/home"));

  if (!lesson) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.title}>Lesson not found</Text>
          <PrimaryButton label="Go back" onPress={close} />
        </View>
      </SafeAreaView>
    );
  }

  const colorOf = (item: LessonItem) => cycleColor(items.indexOf(item));
  const renderCard = (item: LessonItem) => <SignCard item={item} background={colorOf(item)} />;
  const keyOf = (item: LessonItem) => item.id;

  const finishQuestion = (correct: boolean) => {
    const missed = correct ? missedIds : [...missedIds, items[checkIndex].id];
    setMissedIds(missed);
    if (checkIndex + 1 < items.length) {
      setCheckIndex(checkIndex + 1);
    } else {
      setPhase(missed.length > 0 ? "review" : "done");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.page}>
        <View style={styles.headerRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close lesson" onPress={close} style={styles.close}>
            <Feather name="x" size={24} color={color.text} />
          </Pressable>
          <Text style={styles.headerTitle}>{lesson.title}</Text>
        </View>

        {phase !== "done" && (
          <Animated.View key={phase} entering={FadeInDown.duration(350)} style={styles.phase}>
            <Text style={styles.title}>{PHASE_TITLE[phase]}</Text>
            {phase === "teach" && (
              <SwipeDeck items={items} keyOf={keyOf} renderCard={renderCard} onFinish={() => setPhase("check")} />
            )}
            {phase === "check" && (
              <Question
                key={items[checkIndex].id}
                item={items[checkIndex]}
                pool={items}
                background={colorOf(items[checkIndex])}
                onDone={finishQuestion}
              />
            )}
            {phase === "review" && (
              <SwipeDeck
                items={items.filter((i) => missedIds.includes(i.id))}
                keyOf={keyOf}
                renderCard={renderCard}
                onFinish={() => setPhase("done")}
              />
            )}
          </Animated.View>
        )}

        {phase === "done" && (
          <View style={styles.phase}>
            <Animated.View entering={ZoomIn.springify().mass(1).stiffness(150).damping(16)} style={styles.centered}>
              <Text style={styles.doneNumber}>
                {items.length - missedIds.length} / {items.length}
              </Text>
              <Text style={styles.doneText}>right on the first try</Text>
            </Animated.View>
            <PrimaryButton label="Back to Home" onPress={close} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

interface QuestionProps {
  item: LessonItem;
  pool: LessonItem[];
  background: string;
  onDone: (correct: boolean) => void;
}

function Question({ item, pool, background, onDone }: QuestionProps) {
  const [options] = useState(() => buildOptions(item, pool));
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <Animated.View entering={FadeInRight.springify().mass(1).stiffness(150).damping(16)} exiting={FadeOutLeft.duration(150)} style={styles.phase}>
      <View style={styles.questionCard}>
        <SignCard item={item} background={background} hideMeaning />
      </View>
      {options.map((option) => {
        const isCorrect = selected !== null && option === item.gloss;
        const isWrong = option === selected && option !== item.gloss;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={isCorrect ? `${option}, correct answer` : isWrong ? `${option}, incorrect` : option}
            disabled={selected !== null}
            onPress={() => setSelected(option)}
            style={[styles.option, isCorrect && styles.optionCorrect, isWrong && styles.optionWrong]}
          >
            <Text style={[styles.optionText, (isCorrect || isWrong) && styles.optionTextAnswered]}>{option}</Text>
            {(isCorrect || isWrong) && <Feather name={isCorrect ? "check" : "x"} size={20} color={color.onCategory} />}
          </Pressable>
        );
      })}
      <View style={styles.next}>
        {selected !== null && (
          <Animated.View entering={FadeInDown.duration(250)}>
            <PrimaryButton label="Next" onPress={() => onDone(selected === item.gloss)} />
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.app, overflow: "hidden" },
  page: { flex: 1, padding: space[5], paddingTop: space[2], width: "100%", maxWidth: 480, alignSelf: "center" },
  headerRow: { flexDirection: "row", alignItems: "center", marginLeft: -space[2] },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerTitle: { ...font.body, flex: 1 },
  phase: { flex: 1 },
  title: { ...font.headline, textAlign: "center", marginVertical: space[4] },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  questionCard: { flex: 1, marginBottom: space[4] },
  option: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space[5],
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: color.card,
    marginBottom: space[2],
  },
  optionCorrect: { backgroundColor: color.olive, borderColor: color.text },
  optionWrong: { backgroundColor: color.orange, borderColor: color.text },
  optionText: { ...font.body },
  optionTextAnswered: { color: color.onCategory },
  // Reserves the button's space so the options do not move when it appears.
  next: { height: 56, marginTop: space[2] },
  doneNumber: { ...font.display, fontSize: 64, color: color.olive },
  doneText: { ...font.headline },
});
