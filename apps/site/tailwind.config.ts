import { loopZeroUIPreset } from "../../packages/ui/src/styles/tailwind-preset";

export default {
  darkMode: "class",
  content: ["./*.html", "./src/**/*.tsx", "../../packages/ui/src/**/*.{ts,tsx}"],
  presets: [loopZeroUIPreset],
};
