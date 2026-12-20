import { describe, expect, it } from "vitest";
import { isSlideTheme } from "./index.js";

describe("slideThemes registry", () => {
  it("isSlideTheme accepts known themes", () => {
    expect(isSlideTheme("default")).toBe(true);
    expect(isSlideTheme("loopscale")).toBe(true);
  });

  it("isSlideTheme rejects unknown themes and non-strings", () => {
    expect(isSlideTheme("dark")).toBe(false);
    expect(isSlideTheme(42)).toBe(false);
    expect(isSlideTheme(null)).toBe(false);
    expect(isSlideTheme(undefined)).toBe(false);
  });
});
