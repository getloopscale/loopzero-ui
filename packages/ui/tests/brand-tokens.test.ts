/**
 * The default theme is the LoopScale brand: ink and paper neutrals, one brand color (lime),
 * Hanken Grotesk and JetBrains Mono.
 *
 * This file checks that `loopscale` is the default bundled theme and the contrast of every pair a
 * component puts text on in `src/styles/tokens.css`. A token edit that drops a pair below WCAG AA
 * fails here instead of in a screenshot review.
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { contrastRatio } from "../src/themes/contrast.js";
import { builtinThemes } from "../src/themes/index.js";
import { loopscale } from "../src/themes/loopscale.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TOKENS = readFileSync(join(ROOT, "src", "styles", "tokens.css"), "utf8");

/** The declarations of the first rule whose selector is exactly `selector`, at any indent. */
function block(selector: string): Map<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`\\n( *)${escaped} \\{\\n([\\s\\S]*?)\\n\\1\\}`, "u").exec(TOKENS);
  if (match?.[2] === undefined) {
    throw new Error(`tokens.css has no "${selector}" rule`);
  }
  const declarations = new Map<string, string>();
  for (const [, name, value] of match[2].matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gmu)) {
    if (name !== undefined && value !== undefined) {
      declarations.set(name, value.trim());
    }
  }
  return declarations;
}

const light = block(":root");
const dark = new Map([...light, ...block(".dark")]);

function hex(theme: Map<string, string>, token: string): string {
  const value = theme.get(token);
  if (value === undefined || !/^#[0-9a-f]{6}$/u.test(value)) {
    throw new Error(`${token} is not a six-digit hex color: ${String(value)}`);
  }
  return value;
}

function ratio(theme: Map<string, string>, text: string, surface: string): number {
  const measured = contrastRatio(hex(theme, text), hex(theme, surface));
  if (measured === null) {
    throw new Error(`could not measure ${text} on ${surface}`);
  }
  return measured;
}

/** Text token on surface token. Every pair has to reach WCAG AA for normal text. */
const TEXT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["--foreground", "--background"],
  ["--card-foreground", "--card"],
  ["--popover-foreground", "--popover"],
  ["--secondary-foreground", "--secondary"],
  ["--muted-foreground", "--background"],
  ["--muted-foreground", "--card"],
  ["--muted-foreground", "--muted"],
  ["--primary", "--background"],
  ["--primary", "--card"],
  ["--primary-foreground", "--primary"],
  ["--accent-foreground", "--accent"],
  ["--background", "--foreground"],
  ["--success", "--background"],
  ["--success-foreground", "--success"],
  ["--warning", "--background"],
  ["--warning-foreground", "--warning"],
  ["--destructive", "--background"],
  ["--destructive-foreground", "--destructive"],
  ["--info", "--background"],
  ["--info-foreground", "--info"],
  ["--status-online-foreground", "--status-online"],
  ["--status-offline-foreground", "--status-offline"],
  ["--status-degraded-foreground", "--status-degraded"],
  ["--status-info-foreground", "--status-info"],
];

describe("the loopscale theme is the default", () => {
  it("test_loopscale_is_the_first_bundled_theme_so_it_is_the_default", () => {
    expect(builtinThemes[0]).toBe(loopscale);
    expect(loopscale.name).toBe("loopscale");
    expect(loopscale.label).toBe("LoopScale");
  });
});

describe("every text pair reaches WCAG AA (4.5:1)", () => {
  it.each(TEXT_PAIRS)("test_light_%s_on_%s", (text, surface) => {
    expect(ratio(light, text, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(TEXT_PAIRS)("test_dark_%s_on_%s", (text, surface) => {
    expect(ratio(dark, text, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("test_lime_is_not_a_text_color_on_paper", () => {
    // The reason `primary` is olive in light: lime on paper is below 2:1. If this ever passes
    // 4.5:1 the token split above is no longer needed, and the docs that explain it are wrong.
    expect(ratio(light, "--accent", "--background")).toBeLessThan(2);
  });
});
