/** Auditing a whole colour scale, and the thresholds of the runtime pair list. */

import { describe, expect, it } from "vitest";

import { CONTRAST_PAIRS, WCAG_AA, auditColorScale } from "./contrast.js";
import { loopscale } from "./loopscale.js";

describe("auditColorScale", () => {
  it("passes a built-in theme, in both modes", () => {
    for (const mode of ["light", "dark"] as const) {
      const failures = auditColorScale(loopscale[mode]).filter((f) => !f.passes);
      expect(failures, `${mode} mode should have no failing pair`).toEqual([]);
    }
  });

  it("reports every pair, not only the failures — a slider needs to show the approach", () => {
    const findings = auditColorScale(loopscale.dark);

    expect(findings).toHaveLength(CONTRAST_PAIRS.length);
    for (const finding of findings) {
      expect(finding.ratio).not.toBeNull();
      expect(finding.level).not.toBe("unreadable");
    }
  });

  it("catches the failure that shipped in a real product", () => {
    // accent used as a surface grey, so `text-accent` lands on `bg-accent`: 1.61:1.
    const scale = { ...loopscale.dark, accent: "#2f3134", "accent-foreground": "#2b2c2e" };
    const accent = auditColorScale(scale).find((f) => f.background === "accent");

    expect(accent?.passes).toBe(false);
    expect(accent?.ratio ?? 0).toBeLessThan(WCAG_AA.largeText);
  });

  it("treats an unreadable colour as failing, never as passing", () => {
    const scale = { ...loopscale.dark, background: "var(--something)" };
    const finding = auditColorScale(scale).find((f) => f.background === "background");

    expect(finding?.ratio).toBeNull();
    expect(finding?.level).toBe("unreadable");
    expect(finding?.passes).toBe(false);
  });

  it("treats a missing token as failing too", () => {
    const scale: Record<string, string | undefined> = { ...loopscale.dark, card: undefined };
    const finding = auditColorScale(scale).find((f) => f.background === "card");

    expect(finding?.passes).toBe(false);
  });
});

describe("the contrast pair thresholds", () => {
  it("holds body text to the normal threshold and the rest to the large one", () => {
    const body = new Set([
      "foreground vs background",
      "card-foreground vs card",
      "popover-foreground vs popover",
    ]);

    for (const pair of CONTRAST_PAIRS) {
      const key = `${pair.foreground} vs ${pair.background}`;
      expect(pair.minimum, key).toBe(body.has(key) ? WCAG_AA.normalText : WCAG_AA.largeText);
    }
  });
});
