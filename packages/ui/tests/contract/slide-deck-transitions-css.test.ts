/**
 * Contract: the `fade` and `slide` presets of `SlideDeck` animate with the stylesheets an app
 * already imports. The keyframes live in a CSS file of their own, which the JavaScript entry
 * does not load, so they have to reach the app through `styles.css` (and its v3 twin) or
 * through an exported path.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { assertDistPresent } from "../support/dist-gate.js";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST = join(PKG_ROOT, "dist");
const hasDist = existsSync(join(DIST, "styles.css"));
assertDistPresent(hasDist, "dist/styles.css");

const FADE_KEYFRAMES = "@keyframes loopzero-slide-deck-fade-in";
const SLIDE_KEYFRAMES = "@keyframes loopzero-slide-deck-slide-in-right";

/** The stylesheet with every relative `@import` inlined, the way a bundler resolves it. */
function withRelativeImports(file: string, seen = new Set<string>()): string {
  if (seen.has(file)) return "";
  seen.add(file);
  const css = readFileSync(file, "utf8");
  return css.replace(/@import\s+["'](\.{1,2}\/[^"']+)["'][^;]*;/g, (_, path: string) =>
    withRelativeImports(resolve(dirname(file), path), seen),
  );
}

function exportedFile(subpath: string): string | undefined {
  const manifest = JSON.parse(readFileSync(join(PKG_ROOT, "package.json"), "utf8")) as {
    exports: Record<string, unknown>;
  };
  const target = manifest.exports[subpath];
  return typeof target === "string" ? join(PKG_ROOT, target) : undefined;
}

describe.skipIf(!hasDist)("SlideDeck transitions reach the app", () => {
  it.each(["./styles.css", "./styles-v3-legacy.css"])("%s carries the deck keyframes", (sub) => {
    const file = exportedFile(sub);
    expect(file).toBeDefined();
    const css = withRelativeImports(file as string);
    expect(css).toContain(FADE_KEYFRAMES);
    expect(css).toContain(SLIDE_KEYFRAMES);
  });

  it("the deck stylesheet is exported on its own", () => {
    const file = exportedFile("./slide-deck/transitions.css");
    expect(file).toBeDefined();
    expect(existsSync(file as string)).toBe(true);
    expect(readFileSync(file as string, "utf8")).toContain(FADE_KEYFRAMES);
  });
});
