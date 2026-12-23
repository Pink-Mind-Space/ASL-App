import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { color, font, space } from "../../theme";

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={font.display}>Settings</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.app, padding: space[5] },
});
