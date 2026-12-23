import { Image, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { ImageSlot as Slot } from "../data/images";
import { color, font, radius, space } from "../theme";

interface Props {
  source: Slot | undefined;
  /** Shown in the box while the Flow image is missing. */
  label: string;
  /** Read by screen readers. */
  alt: string;
  style?: StyleProp<ViewStyle>;
}

export function ImageSlot({ source, label, alt, style }: Props) {
  if (source) {
    return (
      <View style={style}>
        <Image source={source} style={styles.image} resizeMode="contain" accessible accessibilityLabel={alt} />
      </View>
    );
  }
  return (
    <View style={[styles.empty, style]}>
      <Text style={styles.emptyLabel}>{label}</Text>
      <Text style={styles.emptyHint}>Flow image goes here</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: "100%", height: "100%" },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    padding: space[4],
    borderRadius: radius.card,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: color.muted,
    backgroundColor: color.card,
  },
  emptyLabel: { ...font.body, textAlign: "center" },
  emptyHint: { ...font.caption, marginTop: space[1], textAlign: "center" },
});
