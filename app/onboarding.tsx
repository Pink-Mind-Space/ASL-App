import { useRef, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { PrimaryButton, TextButton } from "../components/Button";
import { Dots } from "../components/Dots";
import { ImageSlot } from "../components/ImageSlot";
import { slideImages } from "../data/images";
import { color, cycleColor, font, radius, space } from "../theme";

const SLIDES = [
  {
    key: "learn",
    title: "Swipe to learn",
    text: "Each card shows one sign and what it means. Swipe to see the next.",
    alt: "The character holding a deck of cards",
  },
  {
    key: "check",
    title: "See what stuck",
    text: "Pick the meaning of each sign you just saw. There is no score and no timer.",
    alt: "The character choosing between three cards",
  },
  {
    key: "remember",
    title: "Remember for longer",
    text: "Signs you miss come back sooner. Signs you know come back less often.",
    alt: "The character smiling as a card returns to them",
  },
] as const;

export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const scroller = useRef<Animated.ScrollView>(null);
  const scrollX = useSharedValue(0);
  const [active, setActive] = useState(0);
  const [pagerHeight, setPagerHeight] = useState(0);
  const isLast = active === SLIDES.length - 1;

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  useAnimatedReaction(
    () => Math.min(Math.max(Math.round(scrollX.value / width), 0), SLIDES.length - 1),
    (page, previous) => {
      if (page !== previous) scheduleOnRN(setActive, page);
    },
    [width]
  );

  const goToSignUp = () => router.push("/sign-up");

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>{!isLast && <TextButton label="Skip" onPress={goToSignUp} />}</View>
      <Animated.ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onLayout={(e) => setPagerHeight(e.nativeEvent.layout.height)}
        style={styles.pager}
      >
        {SLIDES.map((slide, i) => (
          <Slide key={slide.key} slide={slide} index={i} width={width} height={pagerHeight} scrollX={scrollX} />
        ))}
      </Animated.ScrollView>
      <View style={styles.footer}>
        <Dots count={SLIDES.length} active={active} />
        <PrimaryButton
          label={isLast ? "Create your account" : "Next"}
          onPress={() => {
            if (isLast) {
              goToSignUp();
              return;
            }
            scroller.current?.scrollTo({ x: (active + 1) * width, animated: true });
          }}
        />
      </View>
    </SafeAreaView>
  );
}

interface SlideProps {
  slide: (typeof SLIDES)[number];
  index: number;
  width: number;
  height: number;
  scrollX: SharedValue<number>;
}

function Slide({ slide, index, width, height, scrollX }: SlideProps) {
  // The card tilts like one being dealt while the text follows at its own speed.
  const cardStyle = useAnimatedStyle(() => {
    const offset = index - scrollX.value / width;
    return {
      transform: [
        { rotate: `${interpolate(offset, [-1, 0, 1], [-12, 0, 12])}deg` },
        { scale: interpolate(Math.abs(offset), [0, 1], [1, 0.82]) },
      ],
    };
  });
  const textStyle = useAnimatedStyle(() => {
    const offset = index - scrollX.value / width;
    return {
      opacity: interpolate(Math.abs(offset), [0, 0.6], [1, 0], "clamp"),
      transform: [{ translateX: offset * width * 0.35 }],
    };
  });

  return (
    <View style={[styles.slide, { width, height }]}>
      <Animated.View style={[styles.card, { backgroundColor: cycleColor(index) }, cardStyle]}>
        <ImageSlot source={slideImages[slide.key]} label={`Slide ${index + 1}: ${slide.key}`} alt={slide.alt} style={styles.image} />
      </Animated.View>
      <Animated.View style={[styles.textBlock, textStyle]}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.text}>{slide.text}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.app },
  header: { height: 44, alignItems: "flex-end", paddingHorizontal: space[4] },
  pager: { flex: 1 },
  slide: { paddingHorizontal: space[6], paddingVertical: space[4], alignItems: "center" },
  card: { flex: 1, width: "100%", maxWidth: 420, borderRadius: radius.card, padding: space[5] },
  image: { flex: 1, borderRadius: radius.chip, overflow: "hidden", backgroundColor: color.card },
  textBlock: { minHeight: 132, marginTop: space[6], maxWidth: 420 },
  title: { ...font.display, textAlign: "center", marginBottom: space[2] },
  text: { ...font.copy, lineHeight: 24, textAlign: "center" },
  footer: { padding: space[6], paddingTop: 0, gap: space[6], width: "100%", maxWidth: 480, alignSelf: "center" },
});
