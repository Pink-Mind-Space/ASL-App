import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInUp,
  FadeOut,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { cycleColor, font, radius, space } from "../theme";

const CARD_COUNT = 4;

/** Launch loader: four blank cards in the category colours fan out and close like a deck. */
export function DeckLoader() {
  const reducedMotion = useReducedMotion();
  const fan = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) return;
    fan.value = withRepeat(
      withSequence(
        withSpring(1, { mass: 1, damping: 12, stiffness: 120 }),
        withDelay(350, withTiming(0, { duration: 320, easing: Easing.inOut(Easing.cubic) }))
      ),
      -1
    );
  }, [fan, reducedMotion]);

  return (
    <Animated.View
      exiting={FadeOut.duration(250)}
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading 3 Hands"
    >
      <View style={styles.deck}>
        {Array.from({ length: CARD_COUNT }, (_, i) => (
          <LoaderCard key={i} index={i} fan={fan} />
        ))}
      </View>
      <Animated.View entering={FadeInUp.delay(250).duration(450)}>
        <Text style={styles.name}>3 Hands</Text>
      </Animated.View>
    </Animated.View>
  );
}

function LoaderCard({ index, fan }: { index: number; fan: SharedValue<number> }) {
  const offset = index - (CARD_COUNT - 1) / 2;
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: offset * 34 * fan.value },
      { translateY: Math.abs(offset) * 7 * fan.value },
      { rotate: `${offset * 13 * fan.value}deg` },
    ],
  }));
  return <Animated.View style={[styles.card, { backgroundColor: cycleColor(index) }, style]} />;
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  deck: { width: 240, height: 170, alignItems: "center", justifyContent: "center" },
  card: { position: "absolute", width: 92, height: 128, borderRadius: radius.chip },
  name: { ...font.display, marginTop: space[6] },
});
