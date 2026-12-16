import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { defineTheme } from "./define.js";
import { validateTheme } from "./schema.js";
import { ThemeProvider } from "./theme-provider.js";

describe("theme names with capital letters", () => {
  it("ThemeProvider renders a theme that defineTheme returned with a capitalised name", () => {
    const corp = defineTheme({ name: "Corp" });
    expect(() =>
      render(
        <ThemeProvider themes={[corp]} defaultTheme="Corp">
          <p>content</p>
        </ThemeProvider>,
      ),
    ).not.toThrow();
  });

  it("the injected stylesheet targets the theme by its own name", () => {
    const corp = defineTheme({ name: "Corp" });
    render(
      <ThemeProvider themes={[corp]} defaultTheme="Corp">
        <p>content</p>
      </ThemeProvider>,
    );
    const css = document.getElementById("loopzero-ui-theme-vars")?.textContent ?? "";
    expect(css).toContain('[data-theme="Corp"]');
    expect(css).not.toContain("invalid-theme");
  });

  it("the theme schema accepts every name defineTheme accepts", () => {
    for (const name of ["corp", "Corp", "ACME-2"]) {
      expect(validateTheme(defineTheme({ name })).success).toBe(true);
    }
  });
});
