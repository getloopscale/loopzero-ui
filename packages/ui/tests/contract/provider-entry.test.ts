/**
 * Contract: `loopzero-ui/provider` gives an app the provider and the theme API without the
 * rest of the barrel.
 *
 * The provider wraps the whole app, so it loads on every visit. Through the root entry it
 * also brought the slide and whiteboard schemas, which build zod objects when their module
 * runs: the console shipped zod in its eager chunk for a provider, `defineTheme` and one
 * meter (getloopscale/loop-console#474). This entry must reach neither zod nor the engines.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { beforeAll, describe, expect, it } from "vitest";
import { assertDistPresent } from "../support/dist-gate.js";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST_PROVIDER = join(PKG_ROOT, "dist", "provider.js");

const PROVIDER_SYMBOLS = [
  "LoopZeroUIProvider",
  "ThemeProvider",
  "defineTheme",
  "builtinThemes",
] as const;

/** Every bare package a module reaches through static imports, following relative files. */
function staticBarePackages(entry: string): Set<string> {
  const seen = new Set<string>();
  const bare = new Set<string>();
  const pending = [entry];
  const importPattern = /(?:^|[\s;}])(?:import|export)\s*(?:[^'"`;]*?\sfrom\s*)?["']([^"']+)["']/g;
  while (pending.length > 0) {
    const file = pending.pop() as string;
    if (seen.has(file)) continue;
    seen.add(file);
    for (const match of readFileSync(file, "utf-8").matchAll(importPattern)) {
      const specifier = match[1] as string;
      if (specifier.startsWith(".")) pending.push(resolve(dirname(file), specifier));
      else bare.add(specifier);
    }
  }
  return bare;
}

const distBuilt = existsSync(DIST_PROVIDER);
assertDistPresent(distBuilt, "dist/provider.js");

describe.skipIf(!distBuilt)("Contract: the provider entry", () => {
  let mod: Record<string, unknown>;

  beforeAll(async () => {
    mod = (await import(pathToFileURL(DIST_PROVIDER).href)) as Record<string, unknown>;
  }, 60_000);

  it("is exported as ./provider", () => {
    const pkg = JSON.parse(readFileSync(join(PKG_ROOT, "package.json"), "utf-8"));
    expect(pkg.exports["./provider"]).toEqual({
      types: "./dist/provider.d.ts",
      import: "./dist/provider.js",
    });
  });

  it("is a client entry, as its provider is", () => {
    expect(readFileSync(DIST_PROVIDER, "utf-8").startsWith('"use client"')).toBe(true);
  });

  it("exports the provider and the theme API at runtime", () => {
    const missing = PROVIDER_SYMBOLS.filter((name) => mod[name] === undefined);
    expect(missing).toEqual([]);
  });

  it("does not reach zod or the slide and whiteboard engines", () => {
    const reached = [...staticBarePackages(DIST_PROVIDER)];
    expect(reached.filter((name) => name === "zod" || name.startsWith("zod/"))).toEqual([]);
    expect(
      reached.filter((name) =>
        /^(roughjs|perfect-freehand|unified|remark-|rehype-|mdast-|hast-)/.test(name),
      ),
    ).toEqual([]);
  });
});
