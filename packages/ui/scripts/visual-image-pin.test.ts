/**
 * The visual baselines in tests/visual are only comparable when CI and the person who writes them
 * render in the same environment: the same fonts and the same Chromium build. Both run
 * Playwright's container image, named in two places: the `browser` job in
 * .github/workflows/ci.yml and the `quality:visual:docker` script here.
 *
 * Before this check the docs said the baselines came from a v1.49 image while CI ran on the bare
 * runner and the baselines came from a laptop, and 80 of 100 theme-matrix snapshots failed on
 * font rendering alone (CI run 48846767016).
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_ROOT = join(PKG_ROOT, "..", "..");

const IMAGE_PATTERN = /mcr\.microsoft\.com\/playwright:v([0-9.]+)-[a-z]+@sha256:[0-9a-f]{64}/g;

function imagesIn(text: string): string[] {
  return [...text.matchAll(IMAGE_PATTERN)].map((match) => match[0]);
}

const pkg = JSON.parse(readFileSync(join(PKG_ROOT, "package.json"), "utf-8")) as {
  scripts: Record<string, string>;
};
const ciImages = imagesIn(readFileSync(join(REPO_ROOT, ".github/workflows/ci.yml"), "utf-8"));
const scriptImages = imagesIn(pkg.scripts["quality:visual:docker"] ?? "");
const installedPlaywright = (
  createRequire(import.meta.url)("@playwright/test/package.json") as { version: string }
).version;

describe("Playwright image used for the visual baselines", () => {
  it("is named by digest exactly once in CI and once in the docker script", () => {
    expect(ciImages).toHaveLength(1);
    expect(scriptImages).toHaveLength(1);
  });

  it("is the same reference in CI and in the docker script", () => {
    expect(scriptImages[0]).toBe(ciImages[0]);
  });

  it("matches the installed @playwright/test release", () => {
    expect(ciImages[0]).toContain(`playwright:v${installedPlaywright}-`);
  });
});
