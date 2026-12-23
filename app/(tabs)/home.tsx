import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import Animated, { FadeInDown, FadeInRight, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguage } from "../../context/LanguageContext";
import { getLessonsByLanguage, getReviewRecordsByLanguage, getUnitsByLanguage } from "../../data/queries";
import { LANGUAGES } from "../../data/types";
import { color, cycleColor, font, radius, space } from "../../theme";

export default function HomeScreen() {
  const { activeLanguage, setActiveLanguage } = useLanguage();
  const units = getUnitsByLanguage(activeLanguage).sort((a, b) => a.order - b.order);
  const lessons = getLessonsByLanguage(activeLanguage);
  const records = getReviewRecordsByLanguage(activeLanguage);
  const known = records.filter((r) => r.status === "known").length;
  const orderedLessonIds = units.flatMap((u) => u.lessonIds);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>3 Hands</Text>

        <View style={styles.languages}>
          {LANGUAGES.map((language) => {
            const active = language === activeLanguage;
            return (
              <Pressable
                key={language}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.pill, active && styles.pillActive]}
                onPress={() => setActiveLanguage(language)}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{language}</Text>
              </Pressable>
            );
          })}
        </View>

        <ProgressSummary known={known} total={records.length} />

        {units.map((unit, unitIndex) => (
          <Animated.View key={unit.id} entering={FadeInDown.delay(150 + unitIndex * 100).duration(400)} style={styles.unit}>
            <Text style={styles.unitTitle}>{unit.title}</Text>
            <Text style={styles.unitDescription}>{unit.description}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rail} contentContainerStyle={styles.railContent}>
              {lessons
                .filter((l) => l.unitId === unit.id)
                .sort((a, b) => a.order - b.order)
                .map((lesson, i) => (
                  <Animated.View key={lesson.id} entering={FadeInRight.delay(250 + unitIndex * 100 + i * 80).springify().mass(1).stiffness(150).damping(16)}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${lesson.title}, ${lesson.itemIds.length} signs`}
                      onPress={() => router.push(`/lesson/${lesson.id}`)}
                      style={({ pressed }) => [
                        styles.lesson,
                        { backgroundColor: cycleColor(orderedLessonIds.indexOf(lesson.id)) },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.lessonTitle}>{lesson.title}</Text>
                      <Text style={styles.lessonMeta}>{lesson.itemIds.length} signs</Text>
                    </Pressable>
                  </Animated.View>
                ))}
            </ScrollView>
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function ProgressSummary({ known, total }: { known: number; total: number }) {
  const ratio = total === 0 ? 0 : known / total;
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withDelay(300, withTiming(ratio, { duration: 700 }));
  }, [fill, ratio]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <Animated.View entering={FadeInDown.delay(50).duration(400)} style={styles.progress}>
      <Text style={styles.progressNumber}>{Math.round(ratio * 100)}%</Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <Text style={styles.progressLabel}>
        {known} / {total} known
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.app },
  container: { padding: space[5], paddingBottom: space[10] },
  header: { ...font.display, marginBottom: space[4] },
  languages: { flexDirection: "row", gap: space[2], marginBottom: space[5] },
  pill: { minHeight: 44, justifyContent: "center", paddingHorizontal: space[5], borderRadius: radius.pill, backgroundColor: color.card },
  pillActive: { backgroundColor: color.action },
  pillText: { ...font.caption, fontFamily: "Inter_600SemiBold", color: color.text },
  pillTextActive: { color: color.onAction },
  progress: { backgroundColor: color.card, borderRadius: radius.card, padding: space[5], marginBottom: space[8] },
  progressNumber: { ...font.display, fontSize: 48, color: color.olive },
  track: { height: 8, borderRadius: 4, backgroundColor: color.app, overflow: "hidden", marginVertical: space[2] },
  fill: { height: "100%", borderRadius: 4, backgroundColor: color.orange },
  progressLabel: { ...font.caption, color: color.text },
  unit: { marginBottom: space[7] },
  unitTitle: { ...font.headline },
  unitDescription: { ...font.caption, color: color.text, marginTop: 2, marginBottom: space[3] },
  // The rail runs to the screen edges while its cards line up with the page.
  rail: { marginHorizontal: -space[5] },
  railContent: { paddingHorizontal: space[5], gap: space[3] },
  lesson: { width: 160, height: 180, borderRadius: radius.card, padding: space[5], justifyContent: "space-between" },
  pressed: { opacity: 0.85 },
  lessonTitle: { ...font.headline, color: color.onCategory },
  lessonMeta: { ...font.caption, fontFamily: "Inter_600SemiBold", color: color.onCategory },
});
