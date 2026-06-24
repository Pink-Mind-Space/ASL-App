import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { lessons } from "../../data/mockData";
import { getReviewRecordsByLanguage, getUnitsByLanguage } from "../../data/queries";
import { LANGUAGES } from "../../data/types";
import { useLanguage } from "../../context/LanguageContext";

export default function HomeScreen() {
  const { activeLanguage, setActiveLanguage } = useLanguage();
  const units = getUnitsByLanguage(activeLanguage);
  const scopedReviewRecords = getReviewRecordsByLanguage(activeLanguage);

  const knownCount = scopedReviewRecords.filter((r) => r.status === "known").length;
  const totalCount = scopedReviewRecords.length;
  const progress = totalCount === 0 ? 0 : knownCount / totalCount;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>3 Hands</Text>

        <View style={styles.languageSwitcher}>
          {LANGUAGES.map((language) => (
            <Pressable
              key={language}
              style={[styles.languagePill, language === activeLanguage && styles.languagePillActive]}
              onPress={() => setActiveLanguage(language)}
            >
              <Text
                style={[
                  styles.languagePillText,
                  language === activeLanguage && styles.languagePillTextActive,
                ]}
              >
                {language}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <Text style={styles.progressLabel}>
            {knownCount} / {totalCount} known
          </Text>
        </View>

        {units
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((unit) => (
            <View key={unit.id} style={styles.unitBlock}>
              <Text style={styles.unitTitle}>{unit.title}</Text>
              <Text style={styles.unitDescription}>{unit.description}</Text>

              {unit.lessonIds
                .map((id) => lessons.find((l) => l.id === id))
                .filter((l): l is NonNullable<typeof l> => !!l)
                .sort((a, b) => a.order - b.order)
                .map((lesson) => (
                  <Pressable
                    key={lesson.id}
                    style={styles.lessonRow}
                    onPress={() => router.push(`/lesson/${lesson.id}`)}
                  >
                    <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    <Text style={styles.lessonChevron}>{">"}</Text>
                  </Pressable>
                ))}
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 28, fontWeight: "700", marginBottom: 20 },
  languageSwitcher: { flexDirection: "row", gap: 8, marginBottom: 20 },
  languagePill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#F7F8F7",
  },
  languagePillActive: { backgroundColor: "#2D6A4F" },
  languagePillText: { fontSize: 14, fontWeight: "600", color: "#666" },
  languagePillTextActive: { color: "#fff" },
  progressSection: { marginBottom: 28 },
  progressTrack: {
    height: 10,
    borderRadius: 6,
    backgroundColor: "#E6F4EC",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2D6A4F",
    borderRadius: 6,
  },
  progressLabel: { marginTop: 6, fontSize: 13, color: "#666" },
  unitBlock: { marginBottom: 24 },
  unitTitle: { fontSize: 20, fontWeight: "600", marginBottom: 2 },
  unitDescription: { fontSize: 13, color: "#666", marginBottom: 10 },
  lessonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#F7F8F7",
    borderRadius: 12,
    marginBottom: 8,
  },
  lessonTitle: { fontSize: 15, fontWeight: "500" },
  lessonChevron: { fontSize: 16, color: "#999" },
});
