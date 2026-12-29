import type { Theme } from "@kit/themes/index.js";

// Fonts that `styles.css` already loads.
const LOADED_BY_DEFAULT = ["Hanken Grotesk", "JetBrains Mono"];

/** The first family of a font stack, when it is a webfont: those are the quoted ones. */
function webfont(stack: string): string | undefined {
  return /^"([^"]+)"/.exec(stack)?.[1];
}

/** The code that puts one theme of the package in an app. */
export function themeCode({ name, fonts }: Pick<Theme, "name" | "fonts">): string {
  const exported = name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
  const families = [fonts.display, fonts.body, fonts.mono].map(webfont);
  const hasOwnFonts = families.some((family) => family && !LOADED_BY_DEFAULT.includes(family));
  const fontFile = hasOwnFonts ? 'import "loopzero-ui/theme-fonts.css";\n' : "";
  return `import "loopzero-ui/styles.css";
${fontFile}import { ThemeProvider, ${exported} } from "loopzero-ui";

export function App({ children }: { children: React.ReactNode }) {
  return <ThemeProvider themes={[${exported}]}>{children}</ThemeProvider>;
}`;
}
