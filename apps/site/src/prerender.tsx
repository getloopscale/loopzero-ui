import { ThemeScript } from "@kit/themes/theme-script.js";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./app";

/** The page as HTML, so it paints before the script runs and search engines can read it. */
export const render = () => ({
  head: renderToStaticMarkup(<ThemeScript defaultTheme="loopscale" defaultMode="dark" />),
  page: renderToString(<App />),
});
