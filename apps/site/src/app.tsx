import "@kit/styles/global.css";
import { builtinThemes } from "@kit/themes/index.js";
import { ThemeProvider } from "@kit/themes/theme-provider.js";
import { Layout } from "./layout";
import { pageAt } from "./pages";

export function App({ path }: { path: string }) {
  return (
    <ThemeProvider themes={builtinThemes} defaultTheme="loopscale" defaultMode="dark">
      <Layout>{pageAt(path).content}</Layout>
    </ThemeProvider>
  );
}
