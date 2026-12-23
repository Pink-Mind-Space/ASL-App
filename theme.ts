import tokens from "./design-system/tokens/tokens.json";

export const color = {
  app: tokens.color.surface.app,
  card: tokens.color.surface.card,
  text: tokens.color.text.primary,
  muted: tokens.color.text.muted,
  onCategory: tokens.color.text.onCategory,
  action: tokens.color.action.primary,
  onAction: tokens.color.action.onPrimary,
  ...tokens.color.category,
};

const cycle = [color.olive, color.pink, color.orange, color.blue];

/** Category colour for the nth card, following tokens.color.categoryCycle. */
export function cycleColor(index: number): string {
  return cycle[index % cycle.length];
}

export const space = tokens.space;
export const radius = tokens.radius;

// Each weight is its own font file, so styles set fontFamily and never fontWeight.
export const font = {
  display: { fontFamily: "Fredoka_700Bold", fontSize: tokens.type.display.size, color: color.text },
  headline: { fontFamily: "Fredoka_600SemiBold", fontSize: tokens.type.headline.size, color: color.text },
  body: { fontFamily: "Inter_600SemiBold", fontSize: tokens.type.body.size, color: color.text },
  copy: { fontFamily: "Inter_400Regular", fontSize: tokens.type.body.size, color: color.text },
  caption: { fontFamily: "Inter_400Regular", fontSize: tokens.type.caption.size, color: color.muted },
};
