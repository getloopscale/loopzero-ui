import { describe, expect, it } from "vitest";

import { builtinThemes, contrastRatio, deriveColorScale, extraThemes, WCAG_AA } from "../index.js";
import type { ThemeMode } from "./types.js";

const MODES: ThemeMode[] = ["light", "dark"];
/** LoopScale and Vercel Mono ask for a main button in the color of the text. */
const NEUTRAL = ["loopscale", "vercel-mono"];
const all = [...builtinThemes, ...extraThemes];
const colored = all.filter((theme) => !NEUTRAL.includes(theme.name));
const casesOf = (themes: typeof all) =>
  themes.flatMap((theme) => MODES.map((mode) => ({ name: theme.name, mode, scale: theme[mode] })));

/** The value a token has on the page, following `var(--other)`. */
function resolved(scale: Record<string, string | undefined>, token: string): string {
  const value = scale[token] ?? "";
  const reference = /^var\(--([a-z-]+)\)$/.exec(value)?.[1];
  return reference ? resolved(scale, reference) : value;
}

describe("action color", () => {
  it.each(casesOf(colored))("$name paints the main action in $mode mode", ({ scale }) => {
    expect(resolved({ ...scale }, "action")).not.toBe("");
  });

  it.each(casesOf(colored))("$name keeps the button label readable in $mode mode", ({ scale }) => {
    const ratio = contrastRatio(
      resolved({ ...scale }, "action-foreground"),
      resolved({ ...scale }, "action"),
    );

    expect(ratio).toBeGreaterThanOrEqual(WCAG_AA.normalText);
  });

  it.each(casesOf(all.filter((theme) => NEUTRAL.includes(theme.name))))(
    "$name leaves the main action to the color of the text in $mode mode",
    ({ scale }) => {
      expect(scale.action).toBeUndefined();
    },
  );

  it("follows the chosen color in a derived palette", () => {
    const scale = deriveColorScale({ seed: "#7c3aed", mode: "light" });

    expect(resolved({ ...scale }, "action")).toBe(scale?.primary);
  });
});

describe("secondary text", () => {
  it.each(casesOf(all))("$name keeps it readable on every surface in $mode mode", ({ scale }) => {
    const ratios = [scale.background, scale.card, scale.muted].map(
      (surface) => contrastRatio(scale["muted-foreground"], surface) ?? 0,
    );

    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(WCAG_AA.normalText);
  });
});
