import { ReactNode, Ref, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { space } from "../theme";
import { TextButton } from "./Button";
import { Dots } from "./Dots";

const VISIBLE_BEHIND = 2;
const FLING_VELOCITY = 700;
const SPRING = { mass: 1, damping: 18, stiffness: 180 };

interface CardHandle {
  fling: () => void;
}

interface Props<T> {
  items: T[];
  keyOf: (item: T) => string;
  renderCard: (item: T, index: number) => ReactNode;
  /** Called after the last card has left the deck. */
  onFinish: () => void;
}

/** A stack of cards. Swipe the top one either way to reveal the next. */
export function SwipeDeck<T>({ items, keyOf, renderCard, onFinish }: Props<T>) {
  const [index, setIndex] = useState(0);
  // The highest card reached. A card below it is being put back, so it enters from the side.
  const [furthest, setFurthest] = useState(0);
  // Continuous version of index. The cards behind derive their depth from it, so they
  // rise with the drag and do not jump when index changes.
  const position = useSharedValue(0);
  const topCard = useRef<CardHandle>(null);

  const handleSwiped = () => {
    const next = index + 1;
    setIndex(next);
    setFurthest(Math.max(furthest, next));
    if (next === items.length) onFinish();
  };

  const goBack = () => {
    position.value = withSpring(index - 1, SPRING);
    setIndex(index - 1);
  };

  const visible = items.slice(index, index + VISIBLE_BEHIND + 1);

  return (
    <View style={styles.container}>
      <View style={styles.stack}>
        {visible
          .map((item, offset) => {
            const cardIndex = index + offset;
            const isTop = offset === 0;
            return (
              <DeckCard
                key={keyOf(item)}
                ref={isTop ? topCard : null}
                cardIndex={cardIndex}
                isTop={isTop}
                returning={isTop && cardIndex < furthest}
                position={position}
                onSwiped={handleSwiped}
              >
                {renderCard(item, cardIndex)}
              </DeckCard>
            );
          })
          .reverse()}
      </View>
      <Dots count={items.length} active={Math.min(index, items.length - 1)} />
      <View style={styles.controls}>
        <View style={styles.control}>{index > 0 && <TextButton label="Previous" onPress={goBack} />}</View>
        <View style={styles.control}>
          <TextButton label="Next" onPress={() => topCard.current?.fling()} />
        </View>
      </View>
    </View>
  );
}

interface CardProps {
  ref: Ref<CardHandle>;
  cardIndex: number;
  isTop: boolean;
  returning: boolean;
  position: SharedValue<number>;
  onSwiped: () => void;
  children: ReactNode;
}

function DeckCard({ ref, cardIndex, isTop, returning, position, onSwiped, children }: CardProps) {
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const offscreen = width * 1.3;
  const threshold = Math.min(width * 0.28, 140);
  // Cards deal in from the left when the user goes back to them.
  const x = useSharedValue(returning ? -offscreen : 0);
  const y = useSharedValue(0);
  const leaving = useSharedValue(false);
  const settled = useRef(false);

  const flingOff = (direction: 1 | -1) => {
    "worklet";
    if (leaving.value) return;
    leaving.value = true;
    const timing = { duration: reducedMotion ? 0 : 280, easing: Easing.out(Easing.quad) };
    position.value = withTiming(cardIndex + 1, timing);
    x.value = withTiming(direction * offscreen, timing, (finished) => {
      if (finished) scheduleOnRN(onSwiped);
    });
  };

  useImperativeHandle(ref, () => ({ fling: () => flingOff(1) }));

  const pan = Gesture.Pan()
    .enabled(isTop)
    .activeOffsetX([-10, 10])
    .onUpdate((e) => {
      if (leaving.value) return;
      x.value = e.translationX;
      y.value = e.translationY * 0.35;
      position.value = cardIndex + Math.min(Math.abs(e.translationX) / offscreen, 1);
    })
    .onEnd((e) => {
      if (leaving.value) return;
      const flicked = Math.abs(e.velocityX) > FLING_VELOCITY && e.velocityX * e.translationX > 0;
      if (Math.abs(e.translationX) > threshold || flicked) {
        flingOff(e.translationX > 0 ? 1 : -1);
        return;
      }
      x.value = withSpring(0, SPRING);
      y.value = withSpring(0, SPRING);
      position.value = withSpring(cardIndex, SPRING);
    });

  const style = useAnimatedStyle(() => {
    const depth = Math.max(cardIndex - position.value, 0);
    return {
      opacity: interpolate(depth, [VISIBLE_BEHIND, VISIBLE_BEHIND + 0.6], [1, 0], "clamp"),
      transform: [
        { translateX: x.value },
        { translateY: y.value + depth * 16 },
        { rotate: `${(x.value / offscreen) * 22 + depth * (cardIndex % 2 === 0 ? -2.5 : 2.5)}deg` },
        { scale: 1 - depth * 0.05 },
      ],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[StyleSheet.absoluteFill, style]}
        accessibilityElementsHidden={!isTop}
        importantForAccessibility={isTop ? "auto" : "no-hide-descendants"}
        onLayout={() => {
          if (settled.current) return;
          settled.current = true;
          if (returning) x.value = withSpring(0, SPRING);
        }}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stack: { flex: 1, marginBottom: space[10] },
  controls: { flexDirection: "row", justifyContent: "space-between", marginTop: space[2] },
  control: { minWidth: 80, minHeight: 44 },
});
