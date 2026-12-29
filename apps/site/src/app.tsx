import "@kit/styles/global.css";
import { builtinThemes } from "@kit/themes/index.js";
import { ThemeProvider } from "@kit/themes/theme-provider.js";
import { Home } from "./home";

export function App() {
  return (
    <ThemeProvider themes={builtinThemes} defaultTheme="loopscale" defaultMode="dark">
      <Home />
    </ThemeProvider>
  );
}
