import type { Theme } from "./types.js";

/**
 * LoopScale: the default theme, and the brand.
 *
 * Ink and paper neutrals with lime (#C4E34F) as the only brand color, set in Hanken Grotesk for
 * text and JetBrains Mono for code and labels. Dark is ink #111415 with bone #E7E6E0 text; light
 * is paper #F4F3EF with ink #16191A text.
 *
 * How the brand maps onto the token names:
 *
 * - `primary` is the brand color where it has to work as text: lime on ink, and the dark olive
 *   #556B00 on paper, because lime itself sits below 2:1 on paper.
 * - `accent` is lime as a fill, always with ink text on top. It is the one highlighted action on
 *   a screen and never a text color.
 * - `success`, `warning`, `destructive` and `info` carry state and nothing else. Lime sits between
 *   the warning yellow and the success green, so a status always has a text label next to it.
 *
 * The values mirror `src/styles/tokens.css`, so applying this theme by name and rendering with no
 * theme at all paint the same page. `tests/brand-tokens.test.ts` holds both in place.
 */
export const loopscale: Theme = {
  name: "loopscale",
  label: "LoopScale",
  description:
    "LoopScale brand: ink and paper neutrals, lime as the one brand color, Hanken Grotesk and JetBrains Mono.",
  fonts: {
    display: '"Hanken Grotesk", ui-sans-serif, system-ui, "Segoe UI", sans-serif',
    body: '"Hanken Grotesk", ui-sans-serif, system-ui, "Segoe UI", sans-serif',
    mono: '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace',
  },
  light: {
    background: "#f4f3ef",
    foreground: "#16191a",
    card: "#fbfaf7",
    "card-foreground": "#16191a",
    popover: "#fbfaf7",
    "popover-foreground": "#16191a",
    primary: "#556b00",
    "primary-foreground": "#fbfaf7",
    secondary: "#eae8e2",
    "secondary-foreground": "#16191a",
    accent: "#c4e34f",
    "accent-foreground": "#111415",
    muted: "#eae8e2",
    "muted-foreground": "#5a615f",
    border: "#dcdad3",
    input: "#dcdad3",
    ring: "#556b00",
    success: "#1f7a4f",
    "success-foreground": "#fbfaf7",
    warning: "#7a6200",
    "warning-foreground": "#fbfaf7",
    destructive: "#b3372a",
    "destructive-foreground": "#fbfaf7",
    info: "#2c5e99",
    "info-foreground": "#fbfaf7",
    "status-online": "#1f7a4f",
    "status-online-foreground": "#fbfaf7",
    "status-offline": "#b3372a",
    "status-offline-foreground": "#fbfaf7",
    "status-degraded": "#7a6200",
    "status-degraded-foreground": "#fbfaf7",
    "status-info": "#2c5e99",
    "status-info-foreground": "#fbfaf7",
  },
  dark: {
    background: "#111415",
    foreground: "#e7e6e0",
    card: "#181c1d",
    "card-foreground": "#e7e6e0",
    popover: "#1d2223",
    "popover-foreground": "#e7e6e0",
    primary: "#c4e34f",
    "primary-foreground": "#111415",
    secondary: "#202526",
    "secondary-foreground": "#e7e6e0",
    accent: "#c4e34f",
    "accent-foreground": "#111415",
    muted: "#202526",
    "muted-foreground": "#9ba29f",
    border: "#2a3032",
    input: "#2a3032",
    ring: "#c4e34f",
    success: "#5db98a",
    "success-foreground": "#111415",
    warning: "#e6c84f",
    "warning-foreground": "#111415",
    destructive: "#e8705f",
    "destructive-foreground": "#111415",
    info: "#7fa8d9",
    "info-foreground": "#111415",
    "status-online": "#5db98a",
    "status-online-foreground": "#111415",
    "status-offline": "#e8705f",
    "status-offline-foreground": "#111415",
    "status-degraded": "#e6c84f",
    "status-degraded-foreground": "#111415",
    "status-info": "#7fa8d9",
    "status-info-foreground": "#111415",
  },
};
