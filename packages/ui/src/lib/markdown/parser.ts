/**
 * Markdown → React pipeline for chat messages.
 *
 *   parseMarkdownToReact(md, opts)
 *     ├─ preprocessStreaming(md, isStreaming)  → auto-close incomplete tokens
 *     ├─ parseBody(md)                         → mdast Root (micromark + GFM)
 *     ├─ mdastToHast(mdastTree)                → hast Root (allowDangerousHtml=false)
 *     ├─ sanitizeHast(hastTree)                → hast Root via hast-util-sanitize
 *     └─ hastToReact(hastTree)                 → React tree (jsx-runtime)
 *
 * The packages load on first use, with dynamic imports, so an app that never renders Markdown
 * does not carry them. They are optional peers: without them the text shows as it was written.
 * Once loaded, everything after the import is synchronous, which is what lets `<Markdown>` parse
 * during render (see `blocks.ts`).
 */
import type { Root as HastRoot } from "hast";
import type { Root as MdastRoot } from "mdast";
import { createElement, Fragment, type ReactElement } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { isDev } from "../env.js";
import { preprocessStreaming } from "./streaming-preprocess.js";

export interface ParseMarkdownOptions {
  /**
   * Override individual element renderers. The `components` map is passed
   * through to `hast-util-to-jsx-runtime` (e.g. `{ code: MyCodeBlock }`).
   */
  components?: Record<string, unknown>;
  /**
   * True while tokens are still arriving from the model. Enables the
   * streaming-safe preprocess pass. Default: `false`.
   */
  isStreaming?: boolean;
  /**
   * URL schemes kept on `href` and `src`. Relative URLs and `#` anchors are always kept.
   * Default: the sanitizer's own default lists.
   */
  allowedProtocols?: readonly string[];
}

/** The packages of the pipeline, loaded. */
interface MarkdownPackages {
  fromMarkdown: typeof import("mdast-util-from-markdown").fromMarkdown;
  gfmFromMarkdown: typeof import("mdast-util-gfm").gfmFromMarkdown;
  gfm: typeof import("micromark-extension-gfm").gfm;
  toHast: typeof import("mdast-util-to-hast").toHast;
  sanitize: typeof import("hast-util-sanitize").sanitize;
  defaultSchema: typeof import("hast-util-sanitize").defaultSchema;
  toJsxRuntime: typeof import("hast-util-to-jsx-runtime").toJsxRuntime;
}

let loadedPackages: MarkdownPackages | undefined;
let loadingPackages: Promise<MarkdownPackages> | undefined;

/** The packages if they are already loaded, so a caller can parse during render. */
export function loadedMarkdownPackages(): MarkdownPackages | undefined {
  return loadedPackages;
}

/**
 * Load the optional packages once per page. Rejects, for every caller, when one is missing: a
 * module that did not resolve does not start resolving later.
 */
export function loadMarkdownPackages(): Promise<MarkdownPackages> {
  loadingPackages ??= Promise.all([
    import("mdast-util-from-markdown"),
    import("mdast-util-gfm"),
    import("micromark-extension-gfm"),
    import("mdast-util-to-hast"),
    import("hast-util-sanitize"),
    import("hast-util-to-jsx-runtime"),
  ]).then(([from, mdastGfm, gfm, toHast, sanitize, toJsx]) => {
    loadedPackages = {
      fromMarkdown: from.fromMarkdown,
      gfmFromMarkdown: mdastGfm.gfmFromMarkdown,
      gfm: gfm.gfm,
      toHast: toHast.toHast,
      sanitize: sanitize.sanitize,
      defaultSchema: sanitize.defaultSchema,
      toJsxRuntime: toJsx.toJsxRuntime,
    };
    return loadedPackages;
  });
  return loadingPackages;
}

export function parseBody(packages: MarkdownPackages, body: string): MdastRoot {
  return packages.fromMarkdown(body, {
    extensions: [packages.gfm()],
    mdastExtensions: [packages.gfmFromMarkdown()],
  });
}

function mdastToHast({ toHast }: MarkdownPackages, tree: MdastRoot): HastRoot {
  const hast = toHast(tree, { allowDangerousHtml: false });
  if (hast?.type !== "root") {
    return { type: "root", children: hast ? [hast] : [] } as HastRoot;
  }
  return hast as HastRoot;
}

function sanitizeHast(
  { sanitize, defaultSchema }: MarkdownPackages,
  tree: HastRoot,
  allowedProtocols?: readonly string[],
): HastRoot {
  // Allow class names on `pre`/`code` so syntax-highlight passes survive.
  // `defaultSchema.attributes` uses a wider union than hast-util-sanitize's
  // PropertyDefinition; cast to satisfy the parameter type while preserving
  // the same runtime shape `defaultSchema` already uses.
  const schema = {
    ...defaultSchema,
    attributes: {
      ...(defaultSchema.attributes ?? {}),
      code: [...(defaultSchema.attributes?.code ?? []), ["className", /^language-./]],
      pre: [...(defaultSchema.attributes?.pre ?? []), ["className", /./]],
      span: [...(defaultSchema.attributes?.span ?? []), ["className", /./], ["style"]],
    },
    ...(allowedProtocols
      ? {
          protocols: {
            ...(defaultSchema.protocols ?? {}),
            href: [...allowedProtocols],
            src: [...allowedProtocols],
          },
        }
      : {}),
  } as Parameters<typeof sanitize>[1];
  const safe = sanitize(tree, schema);
  return safe.type === "root"
    ? (safe as HastRoot)
    : ({ type: "root", children: [safe] } as HastRoot);
}

function hastToReact(
  { toJsxRuntime }: MarkdownPackages,
  tree: HastRoot,
  components?: Record<string, unknown>,
): ReactElement {
  return toJsxRuntime(tree, {
    Fragment,
    jsx,
    jsxs,
    // `components` is `Record<string, unknown>` on our public surface and
    // `Partial<Components>` here. It cannot be typed as the latter: `hast-util-to-jsx-runtime`
    // is an OPTIONAL peer, so naming its types in our published API would make them a hard
    // requirement for every consumer, including the ones who never render markdown. The cast is
    // the adapter at that boundary, and toJsxRuntime validates what it gets.
    components: components as Parameters<typeof toJsxRuntime>[1]["components"],
  }) as ReactElement;
}

/** Sanitize a Markdown tree and turn it into React elements. The only way out of the pipeline. */
export function renderTree(
  packages: MarkdownPackages,
  tree: MdastRoot,
  opts: Pick<ParseMarkdownOptions, "components" | "allowedProtocols">,
): ReactElement {
  const safe = sanitizeHast(packages, mdastToHast(packages, tree), opts.allowedProtocols);
  return hastToReact(packages, safe, opts.components);
}

/**
 * Public entry point. Returns a Promise<ReactElement> ready to render inline.
 * If any peer-dep is missing at runtime, the function rejects — callers
 * should use `parseMarkdownToReactSafe` for a graceful fallback.
 */
export async function parseMarkdownToReact(
  markdown: string,
  opts: ParseMarkdownOptions = {},
): Promise<ReactElement> {
  const packages = await loadMarkdownPackages();
  const preprocessed = preprocessStreaming(markdown, opts.isStreaming ?? false);
  return renderTree(packages, parseBody(packages, preprocessed), opts);
}

/**
 * Same as `parseMarkdownToReact` but returns a plain-text `<span>` fallback
 * if any peer-dep is missing (instead of rejecting). Used by `<ChatMessage>`
 * to keep the surface rendering when consumers opted out of the markdown
 * stack.
 */
export async function parseMarkdownToReactSafe(
  markdown: string,
  opts: ParseMarkdownOptions = {},
): Promise<ReactElement> {
  try {
    return await parseMarkdownToReact(markdown, opts);
  } catch {
    await reportMissingParserPackages();
    return createElement("span", { className: "whitespace-pre-wrap" }, markdown);
  }
}

/**
 * The packages the pipeline imports, each behind a literal `import()` so bundlers can see it.
 * All are optional peers of `loopzero-ui`.
 */
const PARSER_PACKAGES: ReadonlyArray<readonly [string, () => Promise<unknown>]> = [
  ["mdast-util-from-markdown", () => import("mdast-util-from-markdown")],
  ["mdast-util-gfm", () => import("mdast-util-gfm")],
  ["micromark-extension-gfm", () => import("micromark-extension-gfm")],
  ["mdast-util-to-hast", () => import("mdast-util-to-hast")],
  ["hast-util-sanitize", () => import("hast-util-sanitize")],
  ["hast-util-to-jsx-runtime", () => import("hast-util-to-jsx-runtime")],
];

let missingPackagesReported = false;

/**
 * Tell the developer which parser packages failed to load, once per page load.
 *
 * The fallback above cannot tell a missing package from a document the parser rejects, and an
 * app that never installed the optional peers used to show raw Markdown with nothing in the
 * console. Each package is imported again on its own, so the message names exactly the ones
 * that do not resolve, whatever error text the bundler produces. When all of them load, the
 * failure was something else and nothing is reported.
 */
export async function reportMissingParserPackages(): Promise<void> {
  if (!isDev() || missingPackagesReported) return;
  missingPackagesReported = true;
  const results = await Promise.allSettled(PARSER_PACKAGES.map(([, load]) => load()));
  const missing = PARSER_PACKAGES.filter((_, i) => results[i]?.status === "rejected").map(
    ([name]) => name,
  );
  if (missing.length === 0) return;
  // biome-ignore lint/suspicious/noConsole: dev-only diagnostic for missing optional peers (#3)
  console.warn(
    `[loopzero-ui] Markdown is shown as plain text because these optional packages could not be loaded: ${missing.join(", ")}. Install them with: npm i ${missing.join(" ")}`,
  );
}
