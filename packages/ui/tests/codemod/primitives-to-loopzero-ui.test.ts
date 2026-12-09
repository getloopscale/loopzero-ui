/**
 * The generic primitives moved from `@getloopscale/ui` into `loopzero-ui`. This codemod points
 * an app's imports of them at `loopzero-ui`, and leaves every other name of the kit where it is.
 *
 * A silent under-migration is worse than a crash, because the caller concludes they migrated:
 * the codemod it replaces once printed "applied to 192 file(s)" and changed none, because it
 * required a trailing semicolon (getloopscale/loopzero-ui#41). The cases below keep that from
 * coming back in this direction.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MOVED } from "../../codemod/primitives-to-loopzero-ui.mjs";

const CODEMOD = join(import.meta.dirname, "../../codemod/primitives-to-loopzero-ui.mjs");

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "loopzero-codemod-"));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function fixture(name: string, contents: string): string {
  const path = join(dir, name);
  writeFileSync(path, contents);
  return path;
}

function run(...files: string[]): string {
  return execFileSync("node", [CODEMOD, ...files], { encoding: "utf-8" });
}

describe("primitives-to-loopzero-ui codemod", () => {
  it("rewrites an import that ends with a semicolon", () => {
    const file = fixture("semi.tsx", 'import { Button } from "@getloopscale/ui";\n');

    run(file);

    expect(readFileSync(file, "utf-8")).toBe('import { Button } from "loopzero-ui";\n');
  });

  it("rewrites an import with no semicolon, keeping the file's quotes", () => {
    const file = fixture("no-semi.tsx", "import { Button } from '@getloopscale/ui'\n");

    run(file);

    expect(readFileSync(file, "utf-8")).toBe("import { Button } from 'loopzero-ui'\n");
  });

  it("rewrites a type-only import", () => {
    const file = fixture("types.ts", 'import type { ButtonProps } from "@getloopscale/ui";\n');

    run(file);

    expect(readFileSync(file, "utf-8")).toBe('import type { ButtonProps } from "loopzero-ui";\n');
  });

  it("splits a mixed import, leaving the names that did not move at the kit", () => {
    const file = fixture(
      "mixed.tsx",
      'import { Button, DeploymentRow, Dialog as Modal } from "@getloopscale/ui";\n',
    );

    run(file);
    const out = readFileSync(file, "utf-8");

    expect(out).toContain('import { DeploymentRow } from "@getloopscale/ui";');
    expect(out).toContain('import { Button, Dialog as Modal } from "loopzero-ui";');
  });

  it("reports how many files it changed, not how many it was given", () => {
    const untouched = fixture(
      "untouched.tsx",
      'import { DeploymentRow } from "@getloopscale/ui";\n',
    );

    expect(run(untouched)).toMatch(/changed 0 of 1 file/);
  });

  it("does not rewrite a file it did not change", () => {
    const untouched = fixture("untouched.tsx", 'import { ChatMessage } from "loopzero-ui";\n');
    const before = statSync(untouched).mtimeMs;

    run(untouched);

    expect(statSync(untouched).mtimeMs).toBe(before);
  });

  it("leaves an agent component's name alone", () => {
    // Only names the kit had move. `ChatComposer` was never in `@getloopscale/ui`, so an import
    // of it from there is someone else's mistake, not this migration's to rewrite.
    const file = fixture("agent.tsx", 'import { ChatComposer } from "@getloopscale/ui";\n');

    run(file);

    expect(readFileSync(file, "utf-8")).toBe('import { ChatComposer } from "@getloopscale/ui";\n');
  });

  it("moves the table, empty state, skeleton and pagination names the kit exported", () => {
    // These four shipped in 0.3.0 without an export, so the codemod left them on the kit and an
    // app that used one could not drop it (getloopscale/loopzero-ui#11).
    const names = [
      "Table",
      "TableProps",
      "TableCellProps",
      "TableHeaderCellProps",
      "EmptyState",
      "Skeleton",
      "Pagination",
      "PaginationProps",
      "computePageRange",
    ];
    expect(names.filter((name) => !MOVED.has(name))).toEqual([]);
  });

  it("moves only names the loopzero-ui barrel exports", () => {
    // A name in MOVED that the barrel lacks would turn a working import into a broken one.
    const barrel = readFileSync(join(import.meta.dirname, "../../src/index.ts"), "utf-8");
    const exported = new Set(
      [...barrel.matchAll(/export\s+\{([^}]*)\}\s+from/g)].flatMap((m) =>
        (m[1] ?? "").split(",").map((n) => n.replace(/^\s*type\s+/, "").trim()),
      ),
    );
    expect([...MOVED].filter((name) => !exported.has(name))).toEqual([]);
  });
});
