/**
 * Contract: an app's responsive variant beats the base class the library ships, and the
 * library's own responsive variants keep beating the base classes an app emits.
 *
 * `dist/styles.css` chains the precompiled `dist/components.css` after Tailwind. The app's
 * Tailwind build emits the app's utilities in place of `@import "tailwindcss"`, so every
 * rule in the precompiled sheet comes after them. When both sat in `@layer utilities`, the
 * library's `.inline-flex` beat an app's `md:hidden` on a `Button` at every width: same
 * layer, same specificity, later rule. Tailwind's own ordering (base utilities first,
 * variants after) only holds inside one build, and two builds concatenated break it.
 *
 * The reverse must hold too. A library component that renders `hidden md:flex` has to show
 * from 768px even when the app also uses `hidden` somewhere, which emits the app's own
 * `.hidden`. Moving the whole precompiled sheet below the app fixes the first case and
 * breaks this one, so both are asserted against the same build.
 *
 * The app side is compiled here with Tailwind v4's own compiler from the shipped
 * `dist/styles.css`, which is what an app's `@import "loopzero-ui/styles.css"` runs.
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";
import { resolveProperty } from "../support/css-cascade.js";
import { assertDistPresent } from "../support/dist-gate.js";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST = join(PKG_ROOT, "dist");
const DIST_STYLES = join(DIST, "styles.css");
const DIST_COMPONENTS = join(DIST, "components.css");

/**
 * Tailwind v4's compiler. Resolved from `@tailwindcss/cli` because this tree also holds a
 * v3 `tailwindcss` (a peer of `tailwindcss-animate`), which a plain resolve finds first.
 */
function tailwindV4Dir(): string {
  const req = createRequire(import.meta.url);
  const fromCli = createRequire(req.resolve("@tailwindcss/cli/package.json"));
  return dirname(fromCli.resolve("tailwindcss/package.json"));
}

/** The CSS an app gets from `@import "loopzero-ui/styles.css"` with these classes in its source. */
async function compileApp(appClasses: readonly string[]): Promise<string> {
  const tailwindDir = tailwindV4Dir();
  const { compile } = (await import(join(tailwindDir, "dist", "lib.mjs"))) as {
    compile: (
      css: string,
      opts: {
        base: string;
        loadStylesheet: (
          id: string,
          base: string,
        ) => Promise<{ path: string; base: string; content: string }>;
      },
    ) => Promise<{ build: (candidates: string[]) => string }>;
  };
  const compiler = await compile(readFileSync(DIST_STYLES, "utf-8"), {
    base: DIST,
    loadStylesheet: async (id, base) => {
      const path = id === "tailwindcss" ? join(tailwindDir, "index.css") : resolve(base, id);
      return { path, base: dirname(path), content: readFileSync(path, "utf-8") };
    },
  });
  return compiler.build([...appClasses]);
}

const distBuilt = existsSync(DIST_STYLES) && existsSync(DIST_COMPONENTS);
assertDistPresent(distBuilt, "dist/styles.css and dist/components.css");

const DESKTOP = 1280;
const PHONE = 375;

describe.skipIf(!distBuilt)("Contract: app variants and library classes share the cascade", () => {
  it("ships the base classes the cases below collide with", () => {
    // Without these the assertions below would pass for want of a conflict.
    const shipped = readFileSync(DIST_COMPONENTS, "utf-8");
    expect(shipped).toContain(".hidden{");
    expect(shipped).toContain(".inline-flex{");
    expect(shipped).toMatch(/\.md\\:flex\{/);
  });

  it("applies an app's breakpoint variant over the library's base class", async () => {
    // `<div className="hidden lg:flex">` in the app; the library ships `.hidden` too.
    const css = await compileApp(["hidden", "lg:flex"]);
    const display = (width: number) =>
      resolveProperty(css, {
        classes: ["hidden", "lg:flex"],
        property: "display",
        viewportWidth: width,
      });

    expect(display(DESKTOP)).toBe("flex");
    expect(display(PHONE)).toBe("none");
  });

  it("hides a library Button with an app's md:hidden", async () => {
    // `<Button className="md:hidden">`; the Button renders `inline-flex`.
    const css = await compileApp(["md:hidden"]);
    const display = (width: number) =>
      resolveProperty(css, {
        classes: ["inline-flex", "md:hidden"],
        property: "display",
        viewportWidth: width,
      });

    expect(display(DESKTOP)).toBe("none");
    expect(display(PHONE)).toBe("inline-flex");
  });

  it("keeps a library component's own md:flex over an app's .hidden", async () => {
    // A library component renders `hidden md:flex`; the app uses `hidden` elsewhere, so its
    // build emits `.hidden` as well.
    const css = await compileApp(["hidden"]);
    const display = (width: number) =>
      resolveProperty(css, {
        classes: ["hidden", "md:flex"],
        property: "display",
        viewportWidth: width,
      });

    expect(display(DESKTOP)).toBe("flex");
    expect(display(PHONE)).toBe("none");
  });
});
