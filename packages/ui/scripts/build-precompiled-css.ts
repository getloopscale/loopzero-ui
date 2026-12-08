#!/usr/bin/env tsx
import { spawnSync } from "node:child_process";
/**
 * Pre-compile utility CSS at LIBRARY BUILD TIME.
 *
 * Runs the Tailwind v4 CLI against `src/styles/components-entry.css`,
 * which `@source`-scans the library's own `src/**` and emits the
 * materialized utility rules (hover/focus/active/data-state variants
 * included) to `dist/components.css`.
 *
 * `dist/styles.css` is then amended to `@import "./components.css"`,
 * so a single `@import "loopzero-ui/styles.css"` in the consumer's CSS
 * pulls in every utility the library uses — no filesystem scanning,
 * no symlink dependency, no package-manager fragility.
 *
 * Why this exists: Tailwind v4's `@source` glob does not follow
 * symlinks. Under pnpm, `node_modules/loopzero-ui` is a symlink to a
 * deep `.pnpm` content-hash directory, and the consumer-side
 * `@source "node_modules/loopzero-ui/dist/**\/*.{js,mjs,cjs}"` pattern
 * expands to zero files. Pre-compiling at the library side fixes that
 * for every consumer regardless of package manager.
 *
 * RFC 0008 follow-up #2 (0.6.1-next.0). The output is small (~10-30 KB
 * uncompressed) — only the utilities the library actually uses. Consumer
 * `@theme` overrides still win via the runtime CSS-var cascade.
 */
import { existsSync, statSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  extractControlClasses,
  findUncoveredControlClasses,
} from "./lib/control-class-coverage.js";
import { moveBaseUtilitiesBelowApp } from "./lib/precompiled-layers.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

function resolveTailwindCliBinary(): string {
  // We need the v4 CLI shipped by `@tailwindcss/cli` (the root `.bin/tailwindcss`
  // may be the legacy v3 CLI pulled in by `tailwindcss-animate`). Resolve the
  // package's OWN declared `bin` entry (its `dist/index.mjs`) via Node's module
  // algorithm — the only package-manager-agnostic contract. Do NOT look for a
  // nested `@tailwindcss/cli/node_modules/.bin/tailwindcss` shim: pnpm only
  // materializes that in some hoist layouts, so it is absent under CI's
  // `--frozen-lockfile` install and broke the v0.17.0 release build.
  const req = createRequire(import.meta.url);
  const pkgPath = req.resolve("@tailwindcss/cli/package.json");
  const pkgDir = dirname(pkgPath);
  const pkg = req("@tailwindcss/cli/package.json") as { bin?: string | Record<string, string> };
  const binField = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.tailwindcss;
  if (binField === undefined) {
    throw new Error(
      "[build-precompiled-css] @tailwindcss/cli package.json declares no `tailwindcss` bin entry.",
    );
  }
  const binPath = resolve(pkgDir, binField);
  if (!existsSync(binPath)) {
    throw new Error(
      `[build-precompiled-css] @tailwindcss/cli entry not found at ${binPath}. Run \`pnpm install\` and retry.`,
    );
  }
  return binPath;
}

async function ensureDistDir(): Promise<void> {
  await mkdir(join(ROOT, "dist"), { recursive: true });
}

async function ensureTailwindV4Resolvable(): Promise<void> {
  // EC-9 (2026-05-28) — `tailwindcss-animate@1.0.7` peer-dep `tailwindcss@^3`
  // pulls v3 into pnpm's hoist (`node_modules/tailwindcss -> .pnpm/tailwindcss@3.x`).
  // When `@tailwindcss/cli@4` resolves `@import "tailwindcss"` from the input
  // CSS file's directory, it walks UP from `src/styles/` and finds the v3
  // hoist first → "Can't resolve tailwindcss" because v3 isn't the v4 entry
  // shape. Place a v4 symlink AT the input file's directory level so v4
  // wins the resolution race. Idempotent.
  const stylesNm = join(ROOT, "src/styles/node_modules");
  const linkPath = join(stylesNm, "tailwindcss");
  // Resolve the v4 copy through Node's module algorithm, for the same reason
  // `resolveTailwindCliBinary` does: it is the only package-manager-agnostic contract.
  // The previous `ROOT/node_modules/.pnpm/tailwindcss@4.3.0/...` literal encoded both a
  // version and a store location, and a pnpm workspace puts `.pnpm` at the workspace
  // root rather than inside the package — so it resolved to nothing here.
  //
  // Resolution starts FROM `@tailwindcss/cli`, never from this script: this tree also
  // carries a v3 copy (`tailwindcss-animate`'s peer), and resolving from here would
  // find it first — which is the very collision this symlink exists to break.
  const req = createRequire(import.meta.url);
  const reqFromCli = createRequire(req.resolve("@tailwindcss/cli/package.json"));
  let v4Target: string;
  try {
    v4Target = dirname(reqFromCli.resolve("tailwindcss/package.json"));
  } catch (cause) {
    throw new Error(
      "[build-precompiled-css] tailwindcss could not be resolved from @tailwindcss/cli. Run `pnpm install`.",
      { cause },
    );
  }
  const { version } = req(join(v4Target, "package.json")) as { version: string };
  if (!version.startsWith("4.")) {
    throw new Error(
      `[build-precompiled-css] expected tailwindcss@4 beside @tailwindcss/cli, resolved ${version} at ${v4Target}. The symlink below exists to make v4 win the resolution race against the v3 copy; pointing it at v3 would defeat it.`,
    );
  }
  await mkdir(stylesNm, { recursive: true });
  if (!existsSync(linkPath)) {
    const { symlinkSync } = await import("node:fs");
    symlinkSync(v4Target, linkPath, "dir");
  }
}

async function compileUtilities(): Promise<void> {
  const cli = resolveTailwindCliBinary();
  await ensureTailwindV4Resolvable();
  const inputPath = join(ROOT, "src/styles/components-entry.css");
  const outputPath = join(ROOT, "dist/components.css");

  process.stdout.write(`[build-precompiled-css] running ${cli}\n`);
  process.stdout.write(`  input:  ${inputPath}\n`);
  process.stdout.write(`  output: ${outputPath}\n`);

  // Run the resolved ESM entry via the current Node binary — independent of any
  // executable `.bin` shim the package manager may or may not have created.
  const result = spawnSync(
    process.execPath,
    [cli, "--input", inputPath, "--output", outputPath, "--minify"],
    {
      cwd: ROOT,
      stdio: "inherit",
      encoding: "utf-8",
    },
  );

  if (result.status !== 0) {
    throw new Error(
      `[build-precompiled-css] @tailwindcss/cli exit ${result.status}. See log above.`,
    );
  }

  if (!existsSync(outputPath)) {
    throw new Error(`[build-precompiled-css] expected output missing: ${outputPath}`);
  }

  const bytes = statSync(outputPath).size;
  process.stdout.write(`[build-precompiled-css] wrote ${bytes} bytes\n`);
}

async function chainComponentsCssFromStylesCss(): Promise<void> {
  const stylesPath = join(ROOT, "dist/styles.css");
  if (!existsSync(stylesPath)) {
    throw new Error(
      "[build-precompiled-css] dist/styles.css missing — tsup must run first (onSuccess order).",
    );
  }

  const current = await readFile(stylesPath, "utf-8");
  const importLine = '@import "./components.css";';
  if (current.includes(importLine)) {
    process.stdout.write(
      "[build-precompiled-css] dist/styles.css already chains components.css (idempotent)\n",
    );
    return;
  }

  // Insert among the LEADING `@import`s (right after `@import "tailwindcss";`), NOT at the end:
  // CSS forbids `@import` after any other statement (`@layer base { … }` sits below), so an
  // end-appended import is invalid and a spec-correct PostCSS pipeline (a vanilla `vite` frontend, e.g.
  // the `--surface desktop` webview) hard-errors: "@import must precede all other statements". Placing it
  // among the other imports is valid everywhere; layer precedence is unaffected (Tailwind's `utilities`
  // layer still outranks `base` by layer order, not source order) and consumer `@theme` overrides cascade
  // at runtime via the `--*` CSS vars regardless of import position.
  const anchor = '@import "tailwindcss";';
  if (!current.includes(anchor)) {
    throw new Error(
      `[build-precompiled-css] dist/styles.css missing the '${anchor}' anchor — cannot place the components.css import at a valid position.`,
    );
  }
  const chained = `/* RFC 0008 follow-up #2 — pre-compiled utility rules, emitted at build time by\n   scripts/build-precompiled-css.ts so consumers do not depend on Tailwind v4 @source\n   scanning node_modules (breaks under pnpm symlinks). Kept among the leading @imports —\n   CSS forbids @import after other statements. */\n@import "./components.css";`;
  const next = current.replace(anchor, `${anchor}\n${chained}`);
  await writeFile(stylesPath, next);
  process.stdout.write(
    `[build-precompiled-css] chained @import "./components.css" after the tailwindcss import\n`,
  );
}

/**
 * Refuse to ship a stylesheet that misses a control class the library's own components render.
 *
 * A class like `w-[var(--loopscale-control-h,2rem)]` inlines a design-system default, and the
 * rule Tailwind emits matches that exact string. When the generic primitives lived in another
 * package, a mismatch between the version scanned and the version installed left the icon
 * Button with no width or height. They are compiled from this package's `src/` now, so the
 * classes and the rules come from the same build; this check makes sure Tailwind emitted a rule
 * for every one of them, reading the compiled JS that ships.
 */
async function assertControlClassCoverage(): Promise<void> {
  const dist = join(ROOT, "dist");
  const sources = await Promise.all(
    (await readdir(dist))
      .filter((f) => /\.(js|mjs|cjs)$/.test(f) && !f.includes(".test."))
      .map((f) => readFile(join(dist, f), "utf-8")),
  );
  const classes = extractControlClasses(sources);

  // Fail on an empty sweep rather than pass it: the icon Button alone renders control classes,
  // so finding none means the scan read the wrong place.
  if (classes.length === 0) {
    throw new Error(
      `[build-precompiled-css] found no control class in the compiled JS under ${dist}; refusing to report coverage over an empty scan.`,
    );
  }

  const css = await readFile(join(ROOT, "dist/components.css"), "utf-8");
  const uncovered = findUncoveredControlClasses(sources, css);
  if (uncovered.length > 0) {
    throw new Error(
      [
        "[build-precompiled-css] dist/components.css has no rule for these control classes the",
        `library renders (${uncovered.length}):`,
        ...uncovered.map((c) => `  ${c}`),
        "",
        "The affected controls would render unstyled. Check the @source globs in",
        "src/styles/components-entry.css; do not silence this by loosening the check.",
      ].join("\n"),
    );
  }

  process.stdout.write(
    `[build-precompiled-css] control-class coverage OK (${classes.length} class(es) checked)\n`,
  );
}

/**
 * Put the library's base utilities below the app's and leave its variants above them.
 *
 * `dist/styles.css` chains this sheet after `@import "tailwindcss"`, so all of it lands after
 * the app's utilities. In one shared `@layer utilities` that made the library's `.inline-flex`
 * beat an app's `md:hidden`. See scripts/lib/precompiled-layers.ts.
 */
async function layerPrecompiledUtilities(): Promise<void> {
  const cssPath = join(ROOT, "dist/components.css");
  const css = await readFile(cssPath, "utf-8");
  await writeFile(cssPath, moveBaseUtilitiesBelowApp(css));
  process.stdout.write(
    "[build-precompiled-css] base utilities moved to @layer components, variants kept in @layer utilities\n",
  );
}

async function main(): Promise<void> {
  await ensureDistDir();
  await compileUtilities();
  await chainComponentsCssFromStylesCss();
  await assertControlClassCoverage();
  await layerPrecompiledUtilities();
  process.stdout.write("[build-precompiled-css] done\n");
}

export { resolveTailwindCliBinary };

// Only run main when invoked as the entrypoint (CLI). Importers (the regression
// test) get the pure resolver without side effects.
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err: unknown) => {
    process.stderr.write(`${err instanceof Error ? (err.stack ?? err.message) : String(err)}\n`);
    process.exit(1);
  });
}
