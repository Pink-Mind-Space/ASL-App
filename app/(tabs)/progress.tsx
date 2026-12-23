import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { lessonItems } from "../../data/mockData";
import { getReviewRecordsByLanguage } from "../../data/queries";
import { useLanguage } from "../../context/LanguageContext";
import { color, font, radius, space } from "../../theme";

export default function ProgressScreen() {
  const { activeLanguage } = useLanguage();
  const scopedReviewRecords = getReviewRecordsByLanguage(activeLanguage);
  const known = scopedReviewRecords.filter((r) => r.status === "known");
  const learning = scopedReviewRecords.filter((r) => r.status === "learning");

  const itemFor = (itemId: string) => lessonItems.find((i) => i.id === itemId);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Your Progress ({activeLanguage})</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{known.length}</Text>
            <Text style={styles.statLabel}>Known</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{learning.length}</Text>
            <Text style={styles.statLabel}>Learning</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Learning</Text>
        {learning.length === 0 && <Text style={styles.emptyText}>Nothing in progress yet.</Text>}
        {learning.map((record) => {
          const item = itemFor(record.itemId);
          if (!item) return null;
          return (
            <View key={record.itemId} style={styles.itemRow}>
              <Text style={styles.itemGloss}>{item.gloss}</Text>
              <Text style={styles.itemMeta}>{item.type === "letter" ? "Letter" : "Word"}</Text>
            </View>
          );
        })}

        <Text style={styles.sectionTitle}>Known</Text>
        {known.length === 0 && <Text style={styles.emptyText}>Nothing marked known yet.</Text>}
        {known.map((record) => {
          const item = itemFor(record.itemId);
          if (!item) return null;
          return (
            <View key={record.itemId} style={styles.itemRow}>
              <Text style={styles.itemGloss}>{item.gloss}</Text>
              <Text style={styles.itemMeta}>{item.type === "letter" ? "Letter" : "Word"}</Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const row = { backgroundColor: color.card, borderRadius: radius.card };

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.app },
  container: { padding: space[5], paddingBottom: space[10] },
  header: { ...font.display, marginBottom: space[5] },
  statsRow: { flexDirection: "row", gap: space[3], marginBottom: space[7] },
  statCard: { ...row, flex: 1, paddingVertical: space[5], alignItems: "center" },
  statNumber: { ...font.display, color: color.olive },
  statLabel: { ...font.caption, color: color.text, marginTop: space[1] },
  sectionTitle: { ...font.headline, marginTop: space[3], marginBottom: space[3] },
  emptyText: { ...font.caption, color: color.text, marginBottom: space[3] },
  itemRow: {
    ...row,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: space[4],
    paddingHorizontal: space[5],
    marginBottom: space[2],
  },
  itemGloss: { ...font.body },
  itemMeta: { ...font.caption, color: color.text },
});
