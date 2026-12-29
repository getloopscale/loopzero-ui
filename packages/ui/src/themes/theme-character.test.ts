import { describe, expect, it } from "vitest";

import { builtinThemes, extraThemes } from "../index.js";

const all = [...builtinThemes, ...extraThemes];
const others = all.filter((theme) => theme.name !== "loopscale");

describe("the character of a theme", () => {
  it.each(others)("$name has corners of its own", ({ radius }) => {
    expect(radius).toMatchObject({
      sm: expect.any(String),
      md: expect.any(String),
      lg: expect.any(String),
      xl: expect.any(String),
    });
  });

  it.each(others)("$name says how it shows depth", ({ shadows }) => {
    expect(shadows).toMatchObject({
      sm: expect.any(String),
      md: expect.any(String),
      lg: expect.any(String),
    });
  });

  it("gives no two themes the same fonts, corners and shadows", () => {
    const characters = all.map(({ fonts, radius, shadows }) =>
      JSON.stringify([fonts, radius, shadows]),
    );

    expect(new Set(characters).size).toBe(all.length);
  });

  it("asks no other server for a font", () => {
    expect(all.filter((theme) => theme.fontUrls?.length).map((theme) => theme.name)).toEqual([]);
  });
});
