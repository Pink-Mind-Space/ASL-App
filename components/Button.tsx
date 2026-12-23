import { Pressable, StyleSheet, Text } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { color, font, radius, space } from "../theme";

interface Props {
  label: string;
  onPress: () => void;
}

export function PrimaryButton({ label, onPress }: Props) {
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.96);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
    >
      <Animated.View style={[styles.primary, pressStyle]}>
        <Text style={styles.primaryText}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function TextButton({ label, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={styles.text}>
      <Text style={styles.textLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    backgroundColor: color.action,
    borderRadius: radius.pill,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[6],
  },
  primaryText: { ...font.body, color: color.onAction },
  text: { minHeight: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: space[2] },
  textLabel: { ...font.caption, color: color.text },
});
