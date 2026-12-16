/**
 * Contract: the registry's Select compiles under shadcn's Base UI styles too. For those
 * styles `shadcn add` rewrites `asChild` into Base UI's `render` prop but keeps the Radix
 * import, and Radix `Select.Icon` has no `render` prop, so a single `asChild` in the copied
 * file breaks `tsc` in the consumer's project.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const item = JSON.parse(
  readFileSync(join(process.cwd(), "registry", "r", "select.json"), "utf8"),
) as { files: Array<{ target: string; content: string }> };

describe("registry select item", () => {
  it("passes asChild to no Radix part", () => {
    const code = (content: string): string =>
      content.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const withAsChild = item.files.filter((file) => /\basChild\b/.test(code(file.content)));
    expect(withAsChild.map((file) => file.target)).toEqual([]);
  });
});
