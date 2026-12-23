import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { lessonItems } from "../../data/mockData";
import { getReviewRecordsByLanguage } from "../../data/queries";
import { useLanguage } from "../../context/LanguageContext";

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

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 28, fontWeight: "700", marginBottom: 20 },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 28 },
  statCard: {
    flex: 1,
    backgroundColor: "#F7F8F7",
    borderRadius: 14,
    paddingVertical: 20,
    alignItems: "center",
  },
  statNumber: { fontSize: 28, fontWeight: "700", color: "#2D6A4F" },
  statLabel: { fontSize: 13, color: "#666", marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: "600", marginTop: 12, marginBottom: 10 },
  emptyText: { fontSize: 13, color: "#999", marginBottom: 12 },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F7F8F7",
    borderRadius: 12,
    marginBottom: 8,
  },
  itemGloss: { fontSize: 15, fontWeight: "500" },
  itemMeta: { fontSize: 12, color: "#999" },
});
