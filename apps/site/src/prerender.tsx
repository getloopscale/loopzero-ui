import { ThemeScript } from "@kit/themes/theme-script.js";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./app";
import { type Page, pages } from "./pages";
import type { ComponentPart } from "./stories";

export const SITE = "https://ui.getloopscale.com";
export { catalog } from "./stories";

function Head({ page }: { page: Page }) {
  const url = `${SITE}${page.path}`;
  return (
    <>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="LoopZero UI" />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE}/social.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta
        property="og:image:alt"
        content="An agent asks to run a migration, with its progress, diff and cost beside the conversation"
      />
      <meta name="twitter:card" content="summary_large_image" />
      <ThemeScript defaultTheme="loopscale" defaultMode="dark" />
    </>
  );
}

/** Every page as HTML, so it paints before the script runs and search engines can read it. */
export const renderPages = (partsAt: (path: string) => ComponentPart[]) =>
  pages.map((page) => ({
    path: page.path,
    head: renderToStaticMarkup(<Head page={page} />),
    body: renderToString(<App path={page.path} parts={partsAt(page.path)} />),
  }));
