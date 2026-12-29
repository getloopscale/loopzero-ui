import * as kit from "@kit/index.js";
import { describe, expect, it } from "vitest";
import { ALL_THEMES } from "./all-themes";
import { themeCode } from "./theme-code";

describe("themeCode", () => {
  it.each(ALL_THEMES)("imports $name by the name the package exports", (theme) => {
    const imported = /import \{ ThemeProvider, (\w+) \} from "loopzero-ui"/.exec(themeCode(theme));

    expect(Object.entries(kit)).toContainEqual([imported?.[1], theme]);
  });

  it("loads the font file for a theme with fonts of its own", () => {
    expect(themeCode(kit.gruvbox)).toContain('import "loopzero-ui/theme-fonts.css";');
  });

  it.each([kit.loopscale, kit.githubDark])(
    "leaves the font file out for $name, which has none",
    (theme) => {
      expect(themeCode(theme)).not.toContain("theme-fonts.css");
    },
  );
});
