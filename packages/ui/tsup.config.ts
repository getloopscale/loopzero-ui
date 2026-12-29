import { spawnSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import postcss, { type AtRule, type ChildNode, type Rule } from "postcss";
import { defineConfig } from "tsup";

const requireFromPackage = createRequire(join(process.cwd(), "package.json"));

/**
 * Build `dist/components.css`: the utility rules for every class the library's own components
 * use, compiled at library build time from `src/styles/components-entry.css`, so consumers do
 * not depend on Tailwind v4 `@source` scanning `node_modules` (it does not follow pnpm's
 * symlinks). `dist/styles.css` then imports it.
 */
async function buildPrecompiledCss(): Promise<void> {
  // The v4 CLI is resolved through the `bin` field of `@tailwindcss/cli/package.json`. The
  // nested `@tailwindcss/cli/node_modules/.bin/tailwindcss` shim only exists in some pnpm hoist
  // layouts: it was absent under CI's `--frozen-lockfile` install and broke the 0.17.0 release.
  // The root `.bin/tailwindcss` is the v3 CLI that `tailwindcss-animate` pulls in.
  const cliPkgPath = requireFromPackage.resolve("@tailwindcss/cli/package.json");
  const cliPkg = requireFromPackage(cliPkgPath) as { bin?: string | Record<string, string> };
  const cliBin = typeof cliPkg.bin === "string" ? cliPkg.bin : cliPkg.bin?.tailwindcss;
  if (cliBin === undefined) {
    throw new Error("@tailwindcss/cli package.json declares no `tailwindcss` bin entry.");
  }

  // `@import "tailwindcss"` in the entry resolves upward from `src/styles/` and would find the
  // hoisted v3 copy first. A `src/styles/node_modules/tailwindcss` link to the v4 copy beside
  // the CLI wins that race. Resolved from the CLI, never from here, for the same reason.
  const v4Dir = dirname(createRequire(cliPkgPath).resolve("tailwindcss/package.json"));
  const { version } = requireFromPackage(join(v4Dir, "package.json")) as { version: string };
  if (!version.startsWith("4.")) {
    throw new Error(`Expected tailwindcss@4 beside @tailwindcss/cli, found ${version}.`);
  }
  await mkdir("src/styles/node_modules", { recursive: true });
  if (!existsSync("src/styles/node_modules/tailwindcss")) {
    symlinkSync(v4Dir, "src/styles/node_modules/tailwindcss", "dir");
  }

  const cli = spawnSync(
    process.execPath,
    [
      resolve(dirname(cliPkgPath), cliBin),
      "--input",
      "src/styles/components-entry.css",
      "--output",
      "dist/components.css",
      "--minify",
    ],
    { stdio: "inherit" },
  );
  if (cli.status !== 0) {
    throw new Error(`@tailwindcss/cli failed building dist/components.css (exit ${cli.status}).`);
  }

  // `dist/components.css` is a second Tailwind build chained after the app's. Concatenated in
  // one `@layer utilities`, every library rule lands after every app rule, and the library's
  // `.inline-flex` beats an app's `md:hidden` at every width. Base utilities (no variant) move
  // to `@layer components`, below anything the app emits; variants stay in `@layer utilities`.
  // That restores Tailwind's base-before-variant order across the two builds.
  const css = await readFile("dist/components.css", "utf-8");
  await writeFile("dist/components.css", moveBaseUtilitiesBelowApp(css));

  // The import goes among the leading `@import`s: CSS forbids `@import` after any other
  // statement, and a spec-correct PostCSS pipeline rejects an end-appended one.
  const anchor = '@import "tailwindcss";';
  const styles = await readFile("dist/styles.css", "utf-8");
  if (!styles.includes(anchor)) {
    throw new Error(`dist/styles.css has no '${anchor}' line to place the components.css import.`);
  }
  if (!styles.includes('@import "./components.css";')) {
    await writeFile(
      "dist/styles.css",
      styles.replace(anchor, `${anchor}\n@import "./components.css";`),
    );
  }
}

/** True when a Tailwind candidate has a variant: a `:` outside brackets and parentheses. */
function candidateHasVariant(candidate: string): boolean {
  let depth = 0;
  for (const ch of candidate) {
    if (ch === "[" || ch === "(") depth += 1;
    else if (ch === "]" || ch === ")") depth -= 1;
    else if (ch === ":" && depth === 0) return true;
  }
  return false;
}

function selectorIsVariant(selector: string): boolean {
  for (const match of selector.matchAll(/\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[\w-])+)/g)) {
    const escaped = match[1] as string;
    const unescaped = escaped
      .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, hex: string) =>
        String.fromCodePoint(Number.parseInt(hex, 16)),
      )
      .replace(/\\(.)/g, "$1");
    if (candidateHasVariant(unescaped)) return true;
  }
  return false;
}

/** Split a node into its base part and its variant part; merged selector lists are cloned. */
function splitNode(node: ChildNode): { base?: ChildNode; variant?: ChildNode } {
  if (node.type === "rule") {
    const rule = node as Rule;
    const base = rule.selectors.filter((s) => !selectorIsVariant(s));
    const variant = rule.selectors.filter((s) => selectorIsVariant(s));
    if (variant.length === 0) return { base: rule };
    if (base.length === 0) return { variant: rule };
    return { base: rule.clone({ selectors: base }), variant: rule.clone({ selectors: variant }) };
  }
  if (node.type === "atrule" && (node as AtRule).nodes) {
    const at = node as AtRule;
    const baseChildren: ChildNode[] = [];
    const variantChildren: ChildNode[] = [];
    for (const child of at.nodes ?? []) {
      const part = splitNode(child);
      if (part.base) baseChildren.push(part.base);
      if (part.variant) variantChildren.push(part.variant);
    }
    const wrap = (children: ChildNode[]): AtRule | undefined => {
      if (children.length === 0) return undefined;
      const copy = at.clone({ nodes: [] });
      copy.append(children.map((c) => c.clone()));
      return copy;
    };
    return { base: wrap(baseChildren), variant: wrap(variantChildren) };
  }
  return { variant: node };
}

function moveBaseUtilitiesBelowApp(css: string): string {
  const root = postcss.parse(css);
  for (const node of [...root.nodes]) {
    if (node.type !== "atrule" || node.name !== "layer" || node.params.trim() !== "utilities") {
      continue;
    }
    if (!node.nodes) continue;
    const base: ChildNode[] = [];
    const variant: ChildNode[] = [];
    for (const child of node.nodes) {
      const part = splitNode(child);
      if (part.base) base.push(part.base.clone());
      if (part.variant) variant.push(part.variant.clone());
    }
    if (base.length > 0) {
      const components = postcss.atRule({ name: "layer", params: "components" });
      components.append(base);
      node.before(components);
    }
    if (variant.length > 0) {
      node.removeAll();
      node.append(variant);
    } else {
      node.remove();
    }
  }
  return root.toString();
}

/** Hooks React's server build lacks, and any call that looks like a hook of ours. */
const HOOK =
  /\b(useState|useEffect|useRef|useContext|useReducer|useImperativeHandle|useId|useLayoutEffect|useSyncExternalStore|createContext)\b|\buse[A-Z][A-Za-z0-9]*\s*\(/;

/** True for a source that declares the directive or uses a hook. Comment lines do not count. */
function sourceIsClient(source: string): boolean {
  return source
    .split("\n")
    .some(
      (line) =>
        /^["']use client["']/.test(line) || (!/^\s*(\*|\/[/*])/.test(line) && HOOK.test(line)),
    );
}

/**
 * Put `"use client"` back on the client modules of the output.
 *
 * esbuild drops module-level directives when `splitting: true` ("Module level directives cause
 * errors when bundled"), and `esbuild-plugin-preserve-directives` cannot help because the drop
 * happens in esbuild's own bundle pass. A tsup `banner` would mark every file, including the
 * barrel and the shared chunks that server components import. So the directive goes on (a) every
 * output with a client source in it, which its source map tells, and (b) every entry that only
 * re-exports from those. An entry that also exports plain functions stays unmarked, so a Server
 * Component can call them.
 *
 * A component that takes an icon or another function from a Server Component is written in two
 * files: the shell calls no hook and stays on the server, and what needs the browser lives beside it
 * in `<name>.client.tsx`. `discoverClientParts` gives each of those an entry of its own, so that
 * esbuild never puts it in the same chunk as the shell.
 */
function markClientModules(): void {
  const outputs = readdirSync("dist", { recursive: true, encoding: "utf8" }).filter((name) =>
    existsSync(join("dist", `${name}.map`)),
  );
  const isClient = (name: string): boolean => {
    const map = JSON.parse(readFileSync(join("dist", `${name}.map`), "utf8"));
    // An entry that only re-exports has an empty map.
    return ((map.sourcesContent ?? []) as string[]).some(sourceIsClient);
  };
  const client = new Set(outputs.filter(isClient));
  const reexport = /export\s+(?:\*|\{[^}]*\})\s+from\s+['"][^'"]*?(chunk-[A-Z0-9]+\.js)['"]/g;
  for (const name of outputs) {
    const code = readFileSync(join("dist", name), "utf8");
    const from = [...code.matchAll(reexport)].map((match) => match[1] as string);
    if (from.length > 0 && from.every((chunk) => client.has(chunk))) client.add(name);
  }
  for (const name of client) {
    const file = join("dist", name);
    const code = readFileSync(file, "utf8");
    if (!code.startsWith('"use client"')) writeFileSync(file, `"use client";\n${code}`);
  }
}

/**
 * Auto-discover primitive + composite folders that ship `index.ts`
 * (or `index.tsx`). Skips folders without an entry file and any name
 * in the exclude list (used to avoid colliding with the manual
 * isolated bundles for whiteboard / slide / slide-deck).
 *
 * Subpath tree-shaking plan D1 — Brief #4 / 2026-05-25.
 */
function discoverComponentEntries(
  baseDir: string,
  prefix: "primitives" | "composites",
  exclude: ReadonlySet<string>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const dirent of readdirSync(baseDir, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue;
    if (exclude.has(dirent.name)) continue;
    // EC-5 fix: try both index.ts and index.tsx (forward-compat for
    // future JSX-only entries; currently only slide/plugins/mermaid uses
    // .tsx but that's already a manual entry).
    for (const ext of ["index.ts", "index.tsx"] as const) {
      const candidate = join(baseDir, dirent.name, ext);
      try {
        const stat = statSync(candidate);
        if (stat.isFile()) {
          out[`${prefix}/${dirent.name}/index`] = candidate;
          break;
        }
      } catch {
        // not present — try next extension
      }
    }
  }
  return out;
}

/** The client half of each component written in two files (see `markClientModules`). */
function discoverClientParts(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const dirent of readdirSync("src", { withFileTypes: true, recursive: true })) {
    const [, name] = /^(.+)\.client\.tsx?$/.exec(dirent.name) ?? [];
    if (name) out[`client/${name}`] = join(dirent.parentPath, dirent.name);
  }
  return out;
}

const EXCLUDE = new Set(["whiteboard", "slide", "slide-deck"]);
const primitiveEntries = discoverComponentEntries(
  "src/components/primitives",
  "primitives",
  EXCLUDE,
);
const compositeEntries = discoverComponentEntries(
  "src/components/composites",
  "composites",
  EXCLUDE,
);

export default defineConfig({
  entry: {
    index: "src/index.ts",
    // Engine bundle: must NOT vendor roughjs / perfect-freehand into the main
    // barrel.
    "whiteboard/index": "src/components/primitives/whiteboard/index.ts",
    // Slide engine: must NOT vendor markdown/mdast/hast stack into the main
    // barrel.
    "slide/index": "src/components/primitives/slide/index.ts",
    // Slide rich-content plugins (Tier 2): each plugin owns its own bundle.
    // peer-deps for each plugin stay external — see external[] below.
    "slide/plugins/shiki/index": "src/components/primitives/slide/plugins/shiki/index.ts",
    "slide/plugins/math/index": "src/components/primitives/slide/plugins/math/index.ts",
    "slide/plugins/mermaid/index": "src/components/primitives/slide/plugins/mermaid/index.tsx",
    "slide/plugins/emoji/index": "src/components/primitives/slide/plugins/emoji/index.ts",
    // SlideDeck composite engine: orchestrates Slide primitives with deck-level
    // chrome. Subpath isolated.
    "slide-deck/index": "src/components/composites/slide-deck/index.ts",
    // RFC 0008 — LoopZero zero-config integration. Both entries must keep
    // `vite`, `@tailwindcss/vite`, `tailwindcss`, and `tailwindcss-animate`
    // EXTERNAL (see the `external` array below) so the consumer's installed
    // peers are used and the barrel is never inflated by them.
    "vite-plugin": "src/vite-plugin.ts",
    // RFC 0008 follow-up — `./preset` is now a CSS file (Tailwind v4 dropped
    // JS presets). The legacy v3 JS preset stays available under
    // `./preset-v3-legacy` for any tailwindcss@^3 consumer.
    "preset-v3-legacy": "src/preset-v3-legacy.ts",
    // M5-4 — pure sdk-tools result→props adapters. Lives in src/lib/ (utility,
    // not a component), so it needs a manual entry (the auto-glob only scans
    // src/components/). Imports nothing from loopzero-sdk-tools at runtime.
    "lib/sdk-tools-adapters/index": "src/lib/sdk-tools-adapters/index.ts",
    // The app-level provider and the theme API without the barrel, whose slide and
    // whiteboard schemas build zod objects on load (getloopscale/loop-console#474).
    provider: "src/provider.ts",
    // The brand theme alone, for an app that mounts its own toasts.
    theme: "src/theme.ts",
    // Per-component entries (auto-discovered) — Brief #4 subpath
    // tree-shaking plan. The map is built from src/components/{primitives,
    // composites}/<name>/index.ts at config-load time so new components
    // ship subpath-shaped without manual entry maintenance.
    // Plain functions the package exports beside a client component. As entries they stay out of
    // its chunk, so a Server Component can call them.
    "lib/page-range": "src/lib/page-range.ts",
    "lib/unified-diff": "src/lib/unified-diff.ts",
    ...discoverClientParts(),
    ...primitiveEntries,
    ...compositeEntries,
  },
  format: ["esm"],
  // Per-subpath `.d.ts` is emitted SEPARATELY by `tsc -p tsconfig.dts.json`
  // (wired into `package.json#build`). tsup's rollup-plugin-dts OOMs at 130+
  // entries (ERR_WORKER_OUT_OF_MEMORY — the worker pool does not inherit
  // --max-old-space; confirmed with `resolve:false` + 8 GB heap), so the
  // declaration build is delegated to tsc which scales fine. tsup itself
  // emits ONLY the JS here. `dts: false` keeps tsup off the type graph.
  dts: false,
  sourcemap: true,
  clean: true,
  // Brief #4 D3 — flip splitting on so shared utilities (cn, themes,
  // forwardRef wrappers, lucide imports) dedupe into _chunks/ instead
  // of inlining into every per-component bundle.
  splitting: true,
  treeshake: true,
  // RSC: `"use client"` is re-added after the build by `markClientModules`
  // (called from onSuccess below).
  // Keep esbuild's default chunk naming (`chunk-<hash>.js`): `_chunks/[name]`
  // collided because esbuild gives many shared chunks the same auto-name.
  // `roughjs` exposes submodule imports (`roughjs/bin/svg`, `roughjs/bin/generator`)
  // that must also stay external for the isolated bundle to remain small.
  external: [
    "react",
    "react-dom",
    // Whiteboard peer-deps (D2 of whiteboard plan)
    "roughjs",
    /^roughjs\//,
    "perfect-freehand",
    // Slide peer-deps (D2 of slide plan) — markdown/mdast/hast stack stays external
    // so the isolated bundle imports them at runtime from the consumer's installed
    // peer-deps, never vendored.
    "mdast-util-from-markdown",
    "mdast-util-gfm",
    "micromark-extension-gfm",
    "mdast-util-to-hast",
    "hast-util-sanitize",
    "hast-util-to-jsx-runtime",
    "hast-util-from-html",
    "unist-util-visit",
    "unist-util-visit-parents",
    "yaml",
    /^react\/jsx-runtime/,
    // Tier 2 plugin peer-deps — must stay external so the main slide bundle
    // and individual plugin bundles do not vendor them.
    "shiki",
    /^shiki\//,
    "katex",
    /^katex\//,
    "micromark-extension-math",
    "mdast-util-math",
    "mermaid",
    /^mermaid\//,
    // RFC 0008 peer-deps for the `vite-plugin` + `preset` subpaths. All
    // optional in package.json — the entry bundle must NOT vendor them.
    "vite",
    "@tailwindcss/vite",
    "tailwindcss",
    "tailwindcss-animate",
  ],
  // Portable: Node fs APIs work on Linux, macOS, and Windows (the previous `cp`
  // shell invocation broke under Windows native shells).
  onSuccess: async () => {
    await copyFile("src/styles/tokens.css", "dist/tokens.css");
    await copyFile("src/styles/fonts.css", "dist/fonts.css");
    await copyFile("src/styles/fonts-cdn.css", "dist/fonts-cdn.css");
    await copyFile("src/styles/theme-fonts.css", "dist/theme-fonts.css");
    // RFC 0008 follow-up — `dist/styles.css` IS the Tailwind v4 entry now
    // (`@import "tailwindcss"` + tokens + preset + @layer base). The v3
    // variant (legacy `@tailwind base/components/utilities`) lives at
    // `dist/styles-v3-legacy.css` for any remaining v3 consumer.
    await copyFile("src/styles/global-v4.css", "dist/styles.css");
    await copyFile("src/styles/global.css", "dist/styles-v3-legacy.css");
    // v4 @theme aliases (`--color-*`, `--text-*`, `--radius-*`, …) Tailwind
    // v4 needs to actually emit `.bg-primary`, `.text-body-md`, etc.
    await copyFile("src/styles/tokens-v4.css", "dist/tokens-v4.css");
    // CSS preset for consumers running their own Tailwind v4 build (chain
    // via `@import "loopzero-ui/preset.css"`).
    await copyFile("src/styles/preset.css", "dist/preset.css");
    // Hanken Grotesk + JetBrains Mono woff2 assets and their OFL texts,
    // self-hosted by default per HIGH-002 / D6. dist/fonts/ mirrors src/styles/fonts/
    // so the relative URLs in fonts.css (`./fonts/hanken-grotesk-variable.woff2`)
    // resolve correctly inside the consumer's node_modules/loopzero-ui/dist/ tree.
    await mkdir("dist/fonts", { recursive: true });
    for (const entry of await readdir("src/styles/fonts")) {
      await copyFile(join("src/styles/fonts", entry), join("dist/fonts", entry));
    }
    await buildPrecompiledCss();

    // SlideDeck transition keyframes. The JS entry does not load CSS, so `styles.css` and
    // `styles-v3-legacy.css` import this file and it is exported on its own as well.
    await mkdir("dist/slide-deck", { recursive: true });
    await copyFile(
      "src/components/composites/slide-deck/transitions.css",
      "dist/slide-deck/transitions.css",
    );

    // BotFace motion, shipped the same way.
    await mkdir("dist/bot-face", { recursive: true });
    await copyFile(
      "src/components/primitives/bot-face/animations.css",
      "dist/bot-face/animations.css",
    );

    // Slide theme CSS (D7 / T3.2 of the slide plan). Mirror src/themes/ to
    // dist/slide/themes/ so consumers can `import "loopzero-ui/slide/themes/default.css"`.
    await mkdir("dist/slide/themes", { recursive: true });
    for (const entry of await readdir("src/components/primitives/slide/themes")) {
      if (entry.endsWith(".css")) {
        await copyFile(
          join("src/components/primitives/slide/themes", entry),
          join("dist/slide/themes", entry),
        );
      }
    }

    markClientModules();
  },
});
