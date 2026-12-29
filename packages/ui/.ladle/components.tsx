import type { GlobalProvider } from "@ladle/react";
import "../src/styles/global.css";
import "../src/styles/theme-fonts.css";
import { builtinThemes } from "../src/themes/index.js";
import { ThemeProvider } from "../src/themes/theme-provider.js";

export const Provider: GlobalProvider = ({ children, globalState }) => {
  const mode = globalState.theme === "dark" ? "dark" : "light";
  // The composed screens fill the window; every other story sits in a padded container.
  const isScreen = globalState.story.startsWith("screens--");
  return (
    // `key` remounts on a toolbar change: `defaultMode` is only read once, and without
    // `respectSystemMode={false}` the OS preference would win over Ladle's theme button.
    <ThemeProvider
      key={mode}
      themes={builtinThemes}
      defaultMode={mode}
      respectSystemMode={false}
      storageKey={null}
    >
      <div className="bg-background text-foreground min-h-screen">
        {isScreen ? children : <div className="container py-12">{children}</div>}
      </div>
    </ThemeProvider>
  );
};
