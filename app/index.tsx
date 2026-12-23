import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import Animated, { FadeIn, FadeInDown, SlideInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "../components/Button";
import { DeckLoader } from "../components/DeckLoader";
import { WavingCharacter } from "../components/WavingCharacter";
import { color, font, space } from "../theme";

const LOADER_MS = 2200;

export default function LaunchScreen() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), LOADER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      {loading ? (
        <DeckLoader />
      ) : (
        <View style={styles.container}>
          <Animated.View entering={FadeIn.delay(200).duration(400)}>
            <Text style={styles.title}>Hi! Welcome{"\n"}to 3 Hands</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(300).springify().mass(1).stiffness(150).damping(16)} style={styles.character}>
            <WavingCharacter />
          </Animated.View>
          <Animated.View entering={SlideInDown.delay(1500).springify().mass(1).stiffness(150).damping(16)}>
            <PrimaryButton label="Begin" onPress={() => router.push("/onboarding")} />
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.app, overflow: "hidden" },
  container: { flex: 1, padding: space[6], width: "100%", maxWidth: 480, alignSelf: "center" },
  title: { ...font.display, textAlign: "center", marginTop: space[6] },
  character: { flex: 1, marginVertical: space[8] },
});
