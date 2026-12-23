"use client";

import type { JSX } from "react";
/**
 * `<MermaidDiagram>` — Mermaid diagram renderer.
 *
 * Renders a Mermaid source code block as an inline SVG. Lazy-loads
 * `mermaid` (peer-dep optional, ~200 KB) on mount; falls back to a
 * styled `<pre>` showing the raw source when the peer-dep is missing
 * OR when parsing the diagram fails (invalid syntax).
 *
 * Security note: Mermaid v11+ initialize with `securityLevel: "strict"`
 * by default, which sanitizes HTML inside diagram labels and disables
 * `click` interactions. We re-assert that here.
 *
 * In a chat context an unverified LLM response could include a malformed
 * or hostile diagram — auto-rendering is acceptable under strict mode
 * because the produced SVG goes through Mermaid's own sanitizer first.
 */
import { useEffect, useRef, useState } from "react";
import { cn } from "../cn.js";
import { useLabels } from "../i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../scroll-region.js";

interface MermaidLib {
  initialize: (opts: {
    startOnLoad?: boolean;
    securityLevel?: string;
    theme?: string;
    suppressErrorRendering?: boolean;
  }) => void;
  render: (id: string, src: string) => Promise<{ svg: string }>;
}

let mermaidCache: MermaidLib | null = null;
let mermaidFailed = false;

async function loadMermaid(): Promise<MermaidLib | null> {
  if (mermaidCache) return mermaidCache;
  if (mermaidFailed) return null;
  try {
    const mod = (await import("mermaid")) as unknown as { default?: MermaidLib } & MermaidLib;
    const lib = mod.default ?? mod;
    if (!lib || typeof lib.initialize !== "function") {
      mermaidFailed = true;
      return null;
    }
    mermaidCache = lib;
    return mermaidCache;
  } catch {
    mermaidFailed = true;
    return null;
  }
}

let renderCounter = 0;

/** Mermaid's settings are global, so they are set again before each drawing. */
function configure(mermaid: MermaidLib): void {
  const dark = document.documentElement.classList.contains("dark");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: dark ? "dark" : "default",
    // Without this a broken source leaves Mermaid's own error drawing at the end of the page.
    suppressErrorRendering: true,
  });
}

export interface MermaidDiagramProps {
  /** The Mermaid source code (e.g. `flowchart TD\nA-->B`). */
  source: string;
  className?: string;
}

export function MermaidDiagram({ source, className }: MermaidDiagramProps): JSX.Element {
  const t = useLabels();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const idRef = useRef(`loopzero-mermaid-${++renderCounter}`);
  const drawingRef = useRef<HTMLDivElement>(null);
  const label = t("mermaid.diagram");

  // Mermaid 13 marks its drawing as an image and names it only when the source has an `accTitle`.
  useEffect(() => {
    const drawing = svg ? drawingRef.current?.querySelector("svg") : null;
    if (drawing && !drawing.hasAttribute("aria-labelledby")) {
      drawing.setAttribute("aria-label", label);
    }
  }, [svg, label]);

  useEffect(() => {
    let cancelled = false;
    loadMermaid().then(async (mermaid) => {
      if (cancelled || !mermaid) {
        if (!cancelled) setFailed(true);
        return;
      }
      try {
        configure(mermaid);
        const { svg: out } = await mermaid.render(idRef.current, source);
        if (cancelled) return;
        setSvg(out);
        setFailed(false);
      } catch {
        if (cancelled) return;
        setSvg(null);
        setFailed(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [source]);

  if (svg) {
    return (
      <div
        ref={drawingRef}
        {...scrollRegion(label)}
        className={cn(
          SCROLL_REGION_FOCUS,
          "my-4 flex [justify-content:safe_center] overflow-x-auto",
          className,
        )}
        data-loopzero-mermaid=""
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Mermaid render() output is sanitized SVG it produced itself under securityLevel="strict"; only `source` (already-sanitized markdown content) flows in
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }

  return (
    <div
      className={cn("my-4", className)}
      data-loopzero-mermaid-fallback={failed ? "true" : "loading"}
    >
      {failed ? (
        <p className="text-body-sm text-muted-foreground mb-2">{t("mermaid.failed")}</p>
      ) : null}
      <pre
        {...scrollRegion(label)}
        className={cn(
          "border-border bg-muted/30 text-code-sm overflow-x-auto rounded-lg border p-3",
          SCROLL_REGION_FOCUS,
          failed && "border-warning/40",
        )}
      >
        <code className="language-mermaid">{source}</code>
      </pre>
    </div>
  );
}
