/**
 * Apart from `parser.ts` because it is public: a declaration that names the parser's types makes
 * every app that checks its libraries install the optional Markdown packages.
 */
import { loadMarkdownPackages, reportMissingParserPackages } from "./parser.js";

/**
 * Load the Markdown packages ahead of time. `<Markdown>` and `<ChatMessage>` load them when they
 * first render and show the text unformatted until then, so this is optional. A server that
 * renders with `renderToString`, which does not wait, calls it once at startup to send formatted
 * text from the first request. Resolves to whether the packages are there.
 */
export async function preloadMarkdown(): Promise<boolean> {
  try {
    await loadMarkdownPackages();
    return true;
  } catch {
    await reportMissingParserPackages();
    return false;
  }
}
