import { StyleSheet, Text, View } from "react-native";
import { signImages } from "../data/images";
import { LessonItem } from "../data/types";
import { color, font, radius, space } from "../theme";
import { ImageSlot } from "./ImageSlot";

interface Props {
  item: LessonItem;
  background: string;
  /** Hides the answer when the card is used as a question. */
  hideMeaning?: boolean;
}

export function SignCard({ item, background, hideMeaning = false }: Props) {
  return (
    <View style={[styles.card, { backgroundColor: background }]}>
      {!hideMeaning && (
        <View>
          <Text style={styles.gloss}>{item.gloss}</Text>
          <Text style={styles.meaning}>{item.description}</Text>
        </View>
      )}
      <ImageSlot
        source={signImages[item.id]}
        label={hideMeaning ? "Sign image" : `Sign: ${item.gloss}`}
        alt={hideMeaning ? "The sign to identify" : `The sign for ${item.gloss}`}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: radius.card, padding: space[5], gap: space[4] },
  gloss: { ...font.display, color: color.onCategory },
  meaning: { ...font.body, color: color.onCategory },
  image: { flex: 1, borderRadius: radius.chip, overflow: "hidden", backgroundColor: color.card },
});
