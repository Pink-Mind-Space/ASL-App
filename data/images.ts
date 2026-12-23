import { ImageSourcePropType } from "react-native";

/**
 * Every illustration in the app comes from Flow. Prompts: design-system/flow-prompts.md.
 * To fill a slot, save the file in assets/flow/ and replace null with
 * require("../assets/flow/<file>.png"). Empty slots render a labelled box.
 */
export type ImageSlot = ImageSourcePropType | null;

/** Wave poses in order, from the hand tilted left to the hand tilted right. */
export const waveFrames: [ImageSlot, ImageSlot, ImageSlot] = [null, null, null];

export const slideImages: Record<"learn" | "check" | "remember", ImageSlot> = {
  learn: null,
  check: null,
  remember: null,
};

/** Keyed by LessonItem id. Items that are missing here show an empty slot. */
export const signImages: Record<string, ImageSlot> = {
  "item-a": null,
  "item-b": null,
  "item-c": null,
  "item-hello": null,
  "item-please": null,
};
