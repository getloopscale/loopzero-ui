/**
 * The default theme is the LoopScale brand: ink and paper neutrals, one brand color (lime),
 * Hanken Grotesk and JetBrains Mono.
 *
 * This file pins the brand's own values in `src/styles/tokens.css`, checks that the `loopscale`
 * theme object carries the same values (so `data-theme="loopscale"` and no theme at all paint the
 * same page), and checks the contrast of every pair a component puts text on. A token edit that
 * drifts from the brand, or that drops a pair below WCAG AA, fails here instead of in a
 * screenshot review.
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { contrastRatio } from "../src/themes/contrast.js";
import { builtinThemes } from "../src/themes/index.js";
import { loopscale } from "../src/themes/loopscale.js";
import type { ColorScale } from "../src/themes/types.js";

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

describe("the default theme is the LoopScale brand", () => {
  it.each([
    ["--background", "#f4f3ef"],
    ["--card", "#fbfaf7"],
    ["--border", "#dcdad3"],
    ["--foreground", "#16191a"],
    ["--muted-foreground", "#5a615f"],
    ["--primary", "#556b00"],
    ["--accent", "#c4e34f"],
    ["--accent-foreground", "#111415"],
    ["--success", "#1f7a4f"],
    ["--warning", "#7a6200"],
    ["--destructive", "#b3372a"],
    ["--info", "#2c5e99"],
  ])("test_light_%s_is_the_brand_value", (token, expected) => {
    expect(hex(light, token)).toBe(expected);
  });

  it.each([
    ["--background", "#111415"],
    ["--card", "#181c1d"],
    ["--border", "#2a3032"],
    ["--foreground", "#e7e6e0"],
    ["--muted-foreground", "#9ba29f"],
    ["--primary", "#c4e34f"],
    ["--accent", "#c4e34f"],
    ["--accent-foreground", "#111415"],
    ["--success", "#5db98a"],
    ["--warning", "#e6c84f"],
    ["--destructive", "#e8705f"],
    ["--info", "#7fa8d9"],
  ])("test_dark_%s_is_the_brand_value", (token, expected) => {
    expect(hex(dark, token)).toBe(expected);
  });

  it("test_the_fonts_are_hanken_grotesk_and_jetbrains_mono", () => {
    expect(light.get("--font-body")).toMatch(/^"Hanken Grotesk",/u);
    expect(light.get("--font-display")).toMatch(/^"Hanken Grotesk",/u);
    expect(light.get("--font-mono")).toMatch(/^"JetBrains Mono",/u);
  });

  it.each([
    ["--radius-sm", "4px"],
    ["--radius-md", "7px"],
    ["--radius-lg", "10px"],
    ["--radius-full", "999px"],
  ])("test_%s_is_the_brand_radius", (token, expected) => {
    expect(light.get(token)).toBe(expected);
  });

  it.each(["--shadow-sm", "--shadow-md", "--shadow-lg", "--shadow-glow", "--shadow-glow-strong"])(
    "test_%s_is_flat_in_both_modes",
    (token) => {
      expect(light.get(token)).toBe("none");
      expect(dark.get(token)).toBe("none");
    },
  );
});

describe("the loopscale theme object matches tokens.css", () => {
  it("test_loopscale_is_the_first_bundled_theme_so_it_is_the_default", () => {
    expect(builtinThemes[0]).toBe(loopscale);
    expect(loopscale.name).toBe("loopscale");
    expect(loopscale.label).toBe("LoopScale");
  });

  it.each([
    ["light", light],
    ["dark", dark],
  ] as const)("test_every_%s_color_equals_the_stylesheet_value", (mode, sheet) => {
    const scale: ColorScale = loopscale[mode];
    for (const [key, value] of Object.entries(scale)) {
      expect(value, `${mode}.${key}`).toBe(sheet.get(`--${key}`));
    }
  });

  it("test_the_theme_fonts_equal_the_stylesheet_fonts", () => {
    expect(loopscale.fonts.body).toBe(light.get("--font-body"));
    expect(loopscale.fonts.display).toBe(light.get("--font-display"));
    expect(loopscale.fonts.mono).toBe(light.get("--font-mono"));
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
