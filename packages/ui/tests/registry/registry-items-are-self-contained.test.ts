/**
 * Contract: an item installed from the shadcn registry compiles with what the install brings.
 * `shadcn add <item>` copies the item's files, the files of every item in its
 * `registryDependencies` (recursively) and installs its `dependencies`. Anything a copied
 * file imports has to come from one of those three places.
 *
 * Read from the committed `registry/r/*.json`, which `pnpm registry:check` keeps equal to
 * what `src/` builds, so this checks the artifact consumers download.
 */
import { readFileSync, readdirSync } from "node:fs";
import { builtinModules } from "node:module";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

interface BuiltFile {
  path: string;
  target: string;
  content: string;
}
interface BuiltItem {
  name: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files: BuiltFile[];
}

const OUT_DIR = join(process.cwd(), "registry", "r");
const items = new Map<string, BuiltItem>(
  readdirSync(OUT_DIR)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const item = JSON.parse(readFileSync(join(OUT_DIR, file), "utf8")) as BuiltItem;
      return [item.name, item];
    }),
);

/** Packages every React app already has, so no item needs to declare them. */
const AMBIENT_PACKAGES = new Set(["react", "react-dom"]);

function itemName(dependency: string): string {
  return dependency.replace(/^.*\/r\//, "").replace(/\.json$/, "");
}

/** The item and everything its registryDependencies install, recursively. */
function installedWith(name: string, seen = new Set<string>()): BuiltItem[] {
  const item = items.get(name);
  if (!item || seen.has(name)) return [];
  seen.add(name);
  return [
    item,
    ...(item.registryDependencies ?? []).flatMap((dep) => installedWith(itemName(dep), seen)),
  ];
}

function stripExtension(path: string): string {
  return path.replace(/\.(tsx|ts|jsx|js)$/, "");
}

function packageName(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] as string);
}

interface ImportStatement {
  specifier: string;
  names: string[];
}

/** Source without comments, so a usage example in a doc comment is not read as an import. */
function withoutComments(content: string): string {
  return content.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

function importsOf(source: string): ImportStatement[] {
  const content = withoutComments(source);
  const statements: ImportStatement[] = [];
  const staticRe = /import\s+(type\s+)?([^;]*?)\s+from\s+["']([^"']+)["']/g;
  for (const match of content.matchAll(staticRe)) {
    const clause = match[2] as string;
    const braces = clause.match(/\{([^}]*)\}/);
    const names = braces
      ? (braces[1] as string)
          .split(",")
          .map((part) => part.trim().replace(/^type\s+/, ""))
          .filter(Boolean)
          .map((part) => part.split(/\s+as\s+/)[0] as string)
      : [];
    statements.push({ specifier: match[3] as string, names });
  }
  for (const match of content.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) {
    statements.push({ specifier: match[1] as string, names: [] });
  }
  return statements;
}

function exportsName(content: string, name: string): boolean {
  if (/export\s+\*\s+from/.test(content)) return true;
  const declared = new RegExp(
    `export\\s+(?:declare\\s+)?(?:async\\s+)?(?:const|let|var|function\\*?|class|interface|type|enum)\\s+${name}\\b`,
  );
  if (declared.test(content)) return true;
  for (const match of content.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
    const exported = (match[1] as string)
      .split(",")
      .map((part) => part.trim().replace(/^type\s+/, ""))
      .map((part) => (part.split(/\s+as\s+/)[1] ?? part).trim());
    if (exported.includes(name)) return true;
  }
  return false;
}

function problemsOf(name: string): string[] {
  const installed = installedWith(name);
  const files = new Map<string, string>();
  for (const item of installed) {
    for (const file of item.files) files.set(stripExtension(file.target), file.content);
  }
  const packages = new Set(
    installed.flatMap((item) => [...(item.dependencies ?? []), ...(item.devDependencies ?? [])]),
  );
  const problems: string[] = [];
  const own = items.get(name) as BuiltItem;
  for (const file of own.files) {
    for (const { specifier, names } of importsOf(file.content)) {
      if (specifier.startsWith("@/")) {
        const target = stripExtension(specifier.slice(2));
        const content = files.get(target) ?? files.get(`${target}/index`);
        if (content === undefined) {
          problems.push(`${file.target} imports ${specifier}, which the install does not copy`);
          continue;
        }
        for (const imported of names) {
          if (!exportsName(content, imported)) {
            problems.push(`${file.target} imports ${imported} from ${specifier}, which lacks it`);
          }
        }
      } else if (!specifier.startsWith(".")) {
        const pkg = packageName(specifier);
        if (AMBIENT_PACKAGES.has(pkg) || specifier.startsWith("node:")) continue;
        if (builtinModules.includes(pkg)) continue;
        // A type-only package such as hast arrives as its `@types/<name>` package.
        if (!packages.has(pkg) && !packages.has(`@types/${pkg}`)) {
          problems.push(`${file.target} imports ${specifier}, which no installed item declares`);
        }
      }
    }
  }
  return problems;
}

describe("shadcn registry items", () => {
  it("every item's imports resolve within what installing it brings", () => {
    const problems = [...items.keys()].flatMap((name) =>
      problemsOf(name).map((problem) => `${name}: ${problem}`),
    );
    expect(problems).toEqual([]);
  });
});
