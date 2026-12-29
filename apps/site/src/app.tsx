import "@kit/styles/global.css";
import "@kit/styles/theme-fonts.css";
import { ThemeProvider } from "@kit/themes/theme-provider.js";
import { ALL_THEMES } from "./all-themes";
import { Layout } from "./layout";
import { pageAt } from "./pages";
import { PartsContext } from "./props-section";
import type { ComponentPart } from "./stories";

export function App({ path, parts }: { path: string; parts: ComponentPart[] }) {
  return (
    <ThemeProvider themes={ALL_THEMES} defaultTheme="loopscale" defaultMode="dark">
      <PartsContext value={parts}>
        <Layout>{pageAt(path).content}</Layout>
      </PartsContext>
    </ThemeProvider>
  );
}
