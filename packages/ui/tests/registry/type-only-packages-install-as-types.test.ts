/**
 * A registry item that only imports types from a package whose types live in `@types/<name>` (hast,
 * mdast) must install those types as a devDependency, never the bare npm package: `hast` on npm is
 * an abandoned stub ("Renamed to rehype") and `mdast` is an old Markdown processor, so listing them
 * as dependencies put unrelated runtime code in the user's app.
 *
 * Read from the committed `registry/r/*.json`, which `pnpm registry:check` keeps equal to the source.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

interface BuiltItem {
  name: string;
  dependencies?: string[];
  devDependencies?: string[];
  files: { path: string; content: string }[];
}

const manifest = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as Record<
  string,
  Record<string, string> | undefined
>;
const ownPackages = new Set(
  ["dependencies", "peerDependencies", "devDependencies"].flatMap((key) =>
    Object.keys(manifest[key] ?? {}),
  ),
);
/** Packages this library consumes only through their `@types/*` package. */
const typesOnly = (pkg: string): boolean => !ownPackages.has(pkg) && ownPackages.has(`@types/${pkg}`);

const OUT_DIR = join(process.cwd(), "registry", "r");
const items: BuiltItem[] = readdirSync(OUT_DIR)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(join(OUT_DIR, file), "utf8")) as BuiltItem);

function typeOnlyPackagesOf(item: BuiltItem): Set<string> {
  const found = new Set<string>();
  for (const file of item.files) {
    for (const match of file.content.matchAll(/import\s+type\s+[^;]*?\s+from\s+["']([^"'./@][^"']*)["']/g)) {
      const pkg = (match[1] as string).split("/")[0] as string;
      if (typesOnly(pkg)) found.add(pkg);
    }
  }
  return found;
}

describe("registry items and packages used only for their types", () => {
  it("install @types packages as devDependencies instead of the bare npm package", () => {
    const problems: string[] = [];
    for (const item of items) {
      for (const pkg of typeOnlyPackagesOf(item)) {
        if (item.dependencies?.includes(pkg)) problems.push(`${item.name}: lists "${pkg}" as a dependency`);
        if (!item.devDependencies?.includes(`@types/${pkg}`)) {
          problems.push(`${item.name}: imports types from "${pkg}" without devDependency "@types/${pkg}"`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
