/**
 * Regression for the v0.17.0 release-build failure: `resolveTailwindCliBinary`
 * looked for a NESTED `@tailwindcss/cli/node_modules/.bin/tailwindcss` shim that
 * exists only in some local pnpm layouts. Under CI's `--frozen-lockfile` install
 * (different pnpm hoist) that path is absent, so `pnpm build` failed with
 * "tailwindcss binary not found" and the OIDC publish never ran.
 *
 * The fix resolves the CLI's own `bin` entry from its `package.json` (the
 * package-manager-agnostic contract) and runs it via `node`. This test pins
 * that the resolver returns an existing JS entry, never the brittle `.bin` shim.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveTailwindCliBinary } from "./build-precompiled-css.js";

describe("resolveTailwindCliBinary", () => {
  it("resolves to an existing file (package-manager-agnostic)", () => {
    const bin = resolveTailwindCliBinary();
    expect(existsSync(bin)).toBe(true);
  });

  it("returns the package's declared bin entry, not a nested .bin shim", () => {
    const bin = resolveTailwindCliBinary();
    // The brittle path that broke CI was `.../node_modules/.bin/tailwindcss`.
    expect(bin.includes(`${"node_modules"}/.bin/`)).toBe(false);
    // The real CLI entry is an ESM script run via node.
    expect(bin.endsWith(".mjs")).toBe(true);
  });
});

describe("the icon Button width (squished-button regression)", () => {
  /**
   * `loopzero-ui/styles.css` once shipped the `h-[var(--loopscale-control-h,…)]` of the icon
   * Button but not its `w-[…]` twin, because the Button lived in another package that the
   * precompile did not scan, and the button rendered at content width. The Button is in this
   * package now. These pin the two halves of the fix: the class is in the Button's source, and
   * that source is under a glob the precompile entry scans.
   */
  it("the icon Button renders a design-system width class", () => {
    const button = readFileSync(
      join(import.meta.dirname, "../src/components/primitives/button/button.tsx"),
      "utf-8",
    );
    expect(button).toMatch(/w-\[var\(--loopscale-control-h,[^)]+\)\]/);
  });

  it("the precompile entry scans the components directory", () => {
    const entry = readFileSync(
      join(import.meta.dirname, "../src/styles/components-entry.css"),
      "utf-8",
    );
    expect(entry).toContain('@source "../components/**/*.{ts,tsx}";');
  });
});
