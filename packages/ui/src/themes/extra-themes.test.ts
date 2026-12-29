import { describe, expect, it } from "vitest";

import { builtinThemes, extraThemes } from "../index.js";
import { auditColorScale, contrastRatio, WCAG_AA } from "./contrast.js";
import type { ColorScale, ThemeMode } from "./types.js";

const MODES: ThemeMode[] = ["light", "dark"];
const CASES = extraThemes.flatMap((theme) => MODES.map((mode) => ({ theme, mode })));

/** Colors that components also use for text and icons straight on the page. */
const TEXT_COLORS = [
  "muted-foreground",
  "primary",
  "success",
  "warning",
  "destructive",
  "info",
] as const satisfies ReadonlyArray<keyof ColorScale>;
const SURFACES = ["background", "card", "muted"] as const satisfies ReadonlyArray<keyof ColorScale>;

describe("extraThemes", () => {
  it("adds no theme name that a built-in theme already uses", () => {
    const names = [...builtinThemes, ...extraThemes].map((theme) => theme.name);

    expect(new Set(names).size).toBe(names.length);
  });

  it.each(CASES)("$theme.name passes the contrast audit in $mode mode", ({ theme, mode }) => {
    const failures = auditColorScale(theme[mode]).filter((finding) => !finding.passes);

    expect(failures).toEqual([]);
  });

  it.each(CASES)("$theme.name keeps colored text readable in $mode mode", ({ theme, mode }) => {
    const scale = theme[mode];

    const unreadable = TEXT_COLORS.flatMap((color) =>
      SURFACES.filter(
        (surface) => (contrastRatio(scale[color], scale[surface]) ?? 0) < WCAG_AA.normalText,
      ).map((surface) => `${color} on ${surface}`),
    );

    expect(unreadable).toEqual([]);
  });
});
