import "@kit/styles/global.css";
import { builtinThemes } from "@kit/themes/index.js";
import { ThemeProvider } from "@kit/themes/theme-provider.js";
import { Layout } from "./layout";
import { pageAt } from "./pages";
import { PartsContext } from "./props-section";
import type { ComponentPart } from "./stories";

export function App({ path, parts }: { path: string; parts: ComponentPart[] }) {
  return (
    <ThemeProvider themes={builtinThemes} defaultTheme="loopscale" defaultMode="dark">
      <PartsContext value={parts}>
        <Layout>{pageAt(path).content}</Layout>
      </PartsContext>
    </ThemeProvider>
  );
}
