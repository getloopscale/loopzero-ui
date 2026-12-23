"use client";

import type { JSX } from "react";
/**
 * KaTeX math rendering — inline and block.
 *
 * `<MathInline>` for `$x + y$`, `<MathBlock>` for `$$\sum_i x_i$$`. Both
 * lazy-load `katex` (peer-dep optional). When `katex` is not installed the
 * component renders a plain `<code>` fallback so the chat surface stays
 * usable.
 *
 * Markdown integration: enable in `parseMarkdownToReact` via the
 * `components` map (`{ "math-inline": MathInline, "math-block": MathBlock }`)
 * once a math mdast extension is wired in (`mdast-util-math`, peer-dep).
 */
import { useEffect, useState } from "react";
import { cn } from "../cn.js";
import { useLabels } from "../i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../scroll-region.js";

interface KatexLib {
  renderToString: (
    tex: string,
    opts?: { displayMode?: boolean; throwOnError?: boolean; output?: string },
  ) => string;
}

let katexCache: KatexLib | null = null;
let katexFailed = false;

async function loadKatex(): Promise<KatexLib | null> {
  if (katexCache) return katexCache;
  if (katexFailed) return null;
  try {
    const mod = (await import("katex")) as unknown as { default?: KatexLib } & KatexLib;
    // `katex` ships UMD-default; both shapes exist depending on the bundler.
    const lib = mod.default ?? mod;
    katexCache = lib;
    return katexCache;
  } catch {
    katexFailed = true;
    return null;
  }
}

interface MathProps {
  /** The TeX source string (without `$` or `$$` wrappers). */
  tex: string;
  /** Inline (true) vs display (false). */
  inline: boolean;
  className?: string;
}

function MathImpl({ tex, inline, className }: MathProps): JSX.Element {
  const t = useLabels();
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadKatex().then((katex) => {
      if (cancelled || !katex) return;
      try {
        const out = katex.renderToString(tex, {
          displayMode: !inline,
          throwOnError: false,
          output: "html",
        });
        setHtml(out);
      } catch {
        /* invalid TeX — leave plain fallback */
      }
    });
    return () => {
      cancelled = true;
    };
  }, [tex, inline]);

  // KaTeX hides the letters it draws from assistive technology, so the source is the name.
  const drawn = html
    ? { role: "math", "aria-label": tex, dangerouslySetInnerHTML: { __html: html } }
    : undefined;

  if (inline) {
    return drawn ? (
      <span className={cn("katex-inline", className)} {...drawn} />
    ) : (
      <code
        className={cn(
          "bg-muted text-code-sm rounded px-1.5 py-0.5 font-mono [overflow-wrap:anywhere]",
          className,
        )}
      >
        {tex}
      </code>
    );
  }

  const Region = drawn ? "div" : "pre";
  return (
    <Region
      {...scrollRegion(t("math.formula"))}
      className={cn(
        SCROLL_REGION_FOCUS,
        "my-3 overflow-x-auto",
        drawn
          ? "katex-block"
          : "border-border bg-muted/30 text-code-sm rounded-lg border p-3 font-mono",
        className,
      )}
    >
      {drawn ? <div {...drawn} /> : tex}
    </Region>
  );
}

export type MathInlineProps = Omit<MathProps, "inline">;
export type MathBlockProps = Omit<MathProps, "inline">;

export function MathInline(props: MathInlineProps): JSX.Element {
  return <MathImpl {...props} inline={true} />;
}

export function MathBlock(props: MathBlockProps): JSX.Element {
  return <MathImpl {...props} inline={false} />;
}
