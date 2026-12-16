/**
 * Contract: every component the package exports on its own subpath can also be installed
 * from the shadcn registry, and the registry index lists it.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const manifest = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
  exports: Record<string, string | { import?: string }>;
};
const index = JSON.parse(readFileSync(join(ROOT, "registry", "index.json"), "utf8")) as {
  items: Array<{ name: string }>;
};

const componentSubpaths = Object.entries(manifest.exports)
  .filter(([, target]) => {
    const entry = typeof target === "string" ? target : target.import;
    return typeof entry === "string" && /^\.\/dist\/(primitives|composites)\//.test(entry);
  })
  .map(([subpath]) => subpath.slice(2));

describe("shadcn registry coverage", () => {
  it("finds the component subpaths it checks", () => {
    expect(componentSubpaths.length).toBeGreaterThan(100);
  });

  it("every exported component has an installable registry item listed in the index", () => {
    const indexed = new Set(index.items.map((item) => item.name));
    const missing = componentSubpaths.filter(
      (name) => !indexed.has(name) || !existsSync(join(ROOT, "registry", "r", `${name}.json`)),
    );
    expect(missing).toEqual([]);
  });
});
