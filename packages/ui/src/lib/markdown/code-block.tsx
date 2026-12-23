"use client";

/**
 * `<CodeBlock>` — fenced code block with syntax highlight + copy button.
 *
 * Lazy-loads `shiki` (peer-dep optional). If shiki is not installed, falls
 * back to a plain `<pre><code>` with the language label still visible. The
 * copy button works in both modes (clipboard API only).
 *
 * Inspired by `shadcn.io`'s AI code-block pattern:
 *   - language label top-left
 *   - copy button top-right, icon and word swap for ~2s after a success or a failure
 *   - keyboard accessible (button is a real <button>)
 *   - SSR-safe: highlighted markup is sync-rendered when ready; before
 *     hydration, plain text shows (matches Slide's shiki plugin behavior).
 *
 * Used by `parseMarkdownToReact` via the `components.code` override.
 */
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import type { JSX } from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../cn.js";
import { useLabels } from "../i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../scroll-region.js";

export interface CodeBlockProps {
  /** The raw source code. Newlines preserved verbatim. */
  code: string;
  /** Language hint (`typescript`, `python`, `bash`, …). Falls through if unknown. */
  language?: string;
  /**
   * Dual-theme map: Shiki theme names. Default: `github-light-high-contrast` and
   * `github-dark-default`, whose comments, keywords and strings reach 4.5:1 on the card.
   */
  themes?: { light: string; dark: string };
  /** Extra className for the outer wrapper. */
  className?: string;
}

interface Themes {
  light: string;
  dark: string;
}

const DEFAULT_THEMES: Themes = {
  light: "github-light-high-contrast",
  dark: "github-dark-default",
};
// Early Shiki 1.x releases do not bundle the high contrast theme.
const OLDER_THEMES: Themes = { light: "github-light", dark: "github-dark" };

interface Highlighter {
  codeToHtml: (code: string, options: Record<string, unknown>) => string;
  loadTheme: (...themes: string[]) => Promise<void>;
}

let cachedHighlighter: Highlighter | null = null;
let highlighterFailed = false;
let defaultThemes = DEFAULT_THEMES;

async function getHighlighter(): Promise<Highlighter | null> {
  if (cachedHighlighter) return cachedHighlighter;
  if (highlighterFailed) return null;
  try {
    const shiki = await import("shiki");
    if (!(DEFAULT_THEMES.light in shiki.bundledThemes)) defaultThemes = OLDER_THEMES;
    cachedHighlighter = (await shiki.createHighlighter({
      themes: [defaultThemes.light, defaultThemes.dark],
      langs: [
        "ts",
        "tsx",
        "js",
        "jsx",
        "python",
        "go",
        "rust",
        "java",
        "json",
        "yaml",
        "bash",
        "shell",
        "html",
        "css",
        "sql",
        "markdown",
      ],
    })) as unknown as Highlighter;
    return cachedHighlighter;
  } catch {
    highlighterFailed = true;
    return null;
  }
}

/** Shiki makes its own `<pre>` focusable; the scrolling box around it already is. */
const withoutTabStop = {
  pre(node: { properties: Record<string, unknown> }) {
    delete node.properties.tabindex;
  },
};

type CopyState = "idle" | "copied" | "failed";

const COPY_ICON = { idle: CopyIcon, copied: CheckIcon, failed: XIcon };
const COPY_WORD = {
  idle: "codeBlock.copy",
  copied: "codeBlock.copied",
  failed: "codeBlock.copyFailed",
} as const satisfies Record<CopyState, string>;

export function CodeBlock({ code, language, themes, className }: CodeBlockProps): JSX.Element {
  const t = useLabels();
  const [html, setHtml] = useState<string | null>(null);
  const [copy, setCopy] = useState<CopyState>("idle");
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const light = themes?.light;
  const dark = themes?.dark;

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  useEffect(() => {
    let cancelled = false;
    if (!language) {
      setHtml(null);
      return;
    }
    const highlight = async (): Promise<string | null> => {
      const highlighter = await getHighlighter();
      if (!highlighter) return null;
      const chosen = { light: light ?? defaultThemes.light, dark: dark ?? defaultThemes.dark };
      if (light !== undefined || dark !== undefined) {
        await highlighter.loadTheme(chosen.light, chosen.dark);
      }
      return highlighter.codeToHtml(code, {
        lang: language,
        themes: chosen,
        defaultColor: "light",
        transformers: [withoutTabStop],
      });
    };
    highlight()
      // An unknown language or theme: the plain code below is what shows.
      .catch(() => null)
      .then((out) => {
        if (!cancelled) setHtml(out);
      });
    return () => {
      cancelled = true;
    };
  }, [code, language, light, dark]);

  const handleCopy = async (): Promise<void> => {
    let outcome: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      outcome = "failed";
    }
    setCopy(outcome);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopy("idle"), 2000);
  };

  const CopyStateIcon = COPY_ICON[copy];
  const region = scrollRegion(language ? t("codeBlock.codeIn", { language }) : t("codeBlock.code"));

  return (
    <div
      className={cn(
        "group border-border bg-card relative my-4 min-w-0 overflow-hidden rounded-lg border",
        className,
      )}
      data-loopcode-block=""
    >
      <div className="border-border bg-muted/50 flex items-center justify-between gap-2 border-b px-3 py-1.5">
        <span className="text-label-caps text-muted-foreground min-w-0 truncate font-mono tracking-wider uppercase">
          {language || t("codeBlock.text")}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className={cn(
            "text-label inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2",
            "text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors",
            "focus-visible:outline-ring focus-visible:outline focus-visible:outline-2",
          )}
          aria-label={copy === "idle" ? t("codeBlock.copyCode") : t(COPY_WORD[copy])}
        >
          <CopyStateIcon className="size-3.5" aria-hidden="true" />
          <span aria-live="polite">{t(COPY_WORD[copy])}</span>
        </button>
      </div>
      {html ? (
        <div
          {...region}
          className={cn(
            "text-code-sm overflow-x-auto p-3 [&_pre]:!m-0 [&_pre]:!bg-transparent [&_pre]:!p-0",
            SCROLL_REGION_FOCUS,
          )}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Shiki output is sanitized HTML it produced itself; no user input flows through
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre {...region} className={cn("text-code-sm overflow-x-auto p-3", SCROLL_REGION_FOCUS)}>
          <code className={language ? `language-${language}` : undefined}>{code}</code>
        </pre>
      )}
    </div>
  );
}
