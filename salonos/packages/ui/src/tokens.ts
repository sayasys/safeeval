/**
 * Thai-first design tokens. Thai script needs taller line-height than Latin
 * (ascenders + tone marks stack above the x-height) and a font that ships
 * Thai glyphs — components must never fall back to a Latin-only stack.
 */
export const tokens = {
  font: {
    /** Noto Sans Thai first: full Thai coverage, loops, and tone-mark stacking. */
    family: `"Noto Sans Thai", "Sarabun", "Noto Sans", system-ui, sans-serif`,
    /** Thai tone marks clip below 1.6 at small sizes on Android WebView. */
    lineHeight: 1.7,
  },
  color: {
    background: "#faf7f5",
    surface: "#ffffff",
    text: "#1f1a17",
    textMuted: "#6b625c",
    brand: "#b5527a",
    brandContrast: "#ffffff",
    success: "#1a7f4e",
    warning: "#b25e09",
    danger: "#b3261e",
  },
  /** Owner is mid-manicure with wet hands — nothing tappable below 48px. */
  touchTargetMinPx: 48,
  radius: { card: "12px", control: "10px" },
} as const;

export type Tokens = typeof tokens;
