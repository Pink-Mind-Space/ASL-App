import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { waveFrames } from "../data/images";
import { ImageSlot } from "./ImageSlot";

// Middle, left, middle, right: three waves, then a pause on the middle pose.
const WAVE = [1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2];
const FRAME_MS = 130;
const REST_MS = 1600;
const REST_POSE = 1;

export function WavingCharacter() {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const breath = useSharedValue(0);
  const pose = reducedMotion ? REST_POSE : WAVE[step];

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setTimeout(() => setStep((s) => (s + 1) % WAVE.length), step === 0 ? REST_MS : FRAME_MS);
    return () => clearTimeout(timer);
  }, [step, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    breath.value = withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [breath, reducedMotion]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 * breath.value }, { scale: 1 + 0.012 * breath.value }],
  }));

  return (
    <Animated.View style={[styles.fill, bodyStyle]}>
      {/* All poses stay mounted so a swap never waits for an image to decode. */}
      {waveFrames.map((source, i) => (
        <View key={i} style={[StyleSheet.absoluteFill, { opacity: i === pose ? 1 : 0 }]}>
          <ImageSlot source={source} label={`Character: wave pose ${i + 1}`} alt="A friendly character waving hello" style={styles.fill} />
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
