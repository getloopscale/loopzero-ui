"use client";

import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
/**
 * `<Markdown>` — sanitized, GFM-capable markdown renderer for untrusted text.
 *
 * Raw HTML in the source is never rendered. `allowedProtocols` narrows (or widens) the URL
 * schemes kept on `href` and `src`; relative URLs and `#` anchors are always kept.
 *
 * Fenced code renders through `<CodeBlock>`, inline code through `<InlineCode>`, on top of this
 * package's own `a`/`img` defaults (`slideMarkdownComponents`).
 *
 * A complete document is there on the first render, on the server too, once the parser packages
 * have loaded; until then the text shows unformatted. While streaming, a block that is finished is
 * not parsed again (`lib/markdown/blocks.ts`).
 *
 * Component override pattern is forked from `vercel/ai-elements`
 * `<MessageResponse>` (Apache-2.0, see NOTICE).
 */
import { isValidElement, Suspense, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { createMarkdownBlocks, renderMarkdownBlocks } from "../../../lib/markdown/blocks.js";
import { CodeBlock } from "../../../lib/markdown/code-block.js";
import { InlineCode } from "../../../lib/markdown/inline-code.js";
import { loadedMarkdownPackages } from "../../../lib/markdown/parser.js";
import { preloadMarkdown } from "../../../lib/markdown/preload.js";
import { slideMarkdownComponents } from "../../primitives/slide/index.js";
import { Table } from "../../primitives/table/index.js";

export interface MarkdownProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "className"> {
  /** Markdown source. Raw HTML in it is never rendered. */
  source: string;
  /**
   * True while tokens are still arriving. Enables the streaming-safe preprocess pass
   * (auto-closes incomplete `**bold`, fences, links, math).
   */
  isStreaming?: boolean;
  /**
   * URL schemes kept on `href` and `src`. Relative URLs and `#` anchors are always kept.
   * Default: the sanitizer's default list.
   */
  allowedProtocols?: readonly string[];
  /** Extra className on the prose wrapper. */
  className?: string;
}

function extractLanguage(props: Record<string, unknown>): string | undefined {
  const cls = props.className as unknown as string | string[] | undefined;
  const list = typeof cls === "string" ? [cls] : Array.isArray(cls) ? cls : [];
  for (const c of list) {
    if (typeof c === "string" && c.startsWith("language-")) {
      return c.slice("language-".length);
    }
  }
  return undefined;
}

function extractText(children: ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(extractText).join("");
  if (
    children &&
    typeof children === "object" &&
    "props" in children &&
    (children as { props?: { children?: ReactNode } }).props
  ) {
    return extractText((children as { props: { children?: ReactNode } }).props.children);
  }
  return "";
}

const MARKDOWN_COMPONENTS: Record<string, unknown> = {
  // The package's element defaults FIRST, this surface's overrides after, so a key spelled here
  // wins. `slideMarkdownComponents` supplies `a` and `img`; `code`/`pre` below are the chat's own.
  //
  // ## Why the defaults are spread here and not merged inside `parser.ts`
  //
  // Both were measured before choosing. Merging in the parser resolves the class for every caller,
  // and the class has exactly ONE member: `parseMarkdownToReactSafe` is reachable from no published
  // subpath (106 explicit entries, no wildcard, none targeting `lib/markdown`) and this file is its
  // only caller in the tree — the slide runs its own `primitives/slide/parse.ts`. So the generality
  // buys nothing today, and it costs: a probe of that shape turned `parser.test.ts > renders links`
  // red, because that case asserts the parser's output for a caller passing NO map at all. Changing
  // what the parser does with an absent map is a wider change than this item measured, and it would
  // give the package a third answer to merge-vs-replace next to `slide.tsx`'s deliberate replace.
  //
  // Spreading here changes only the surface the item is about and leaves the parser's contract as
  // it is. If a second caller of the parser ever appears, that is when merging earns its ADR.
  //
  // The map is named for the slide because that is where it was written, not because its content is
  // slide-specific: it sets `loading`/`decoding` on an image and `rel` on an external anchor, which
  // every markdown surface in this package wants. Reused rather than copied — a second definition
  // would be two places to fix the next time a default changes.
  ...slideMarkdownComponents,
  // Read cell by cell, a wide table is only useful with its columns intact, so it scrolls.
  table: ({ children }: { children?: ReactNode }) => (
    <Table.Container className="my-3">
      <table>{children}</table>
    </Table.Container>
  ),
  code: (props: Record<string, unknown> & { children?: ReactNode }) => (
    <InlineCode {...props}>{props.children}</InlineCode>
  ),
  // A `pre` always wraps a code block, with or without a language. `<CodeBlock>` brings its own
  // wrapper, so the `<code>` inside is read here and not rendered.
  pre: ({ children }: { children?: ReactNode }) => {
    const code = isValidElement<Record<string, unknown>>(children) ? children.props : {};
    return <CodeBlock code={extractText(children)} language={extractLanguage(code)} />;
  },
};

type ContentProps = Pick<MarkdownProps, "source" | "allowedProtocols"> & { isStreaming: boolean };

function PlainText({ source }: { source: string }) {
  return <span className="whitespace-pre-wrap">{source}</span>;
}

let ready: Promise<boolean> | undefined;
let available: boolean | undefined;

/** The parsed document. Suspends once per page, while the parser packages load. */
function MarkdownContent({ source, isStreaming, allowedProtocols }: ContentProps): ReactNode {
  const [blocks] = useState(createMarkdownBlocks);
  const packages = loadedMarkdownPackages();
  if (!packages) {
    if (available === false) return <PlainText source={source} />;
    ready ??= preloadMarkdown().then((loaded) => {
      available = loaded;
      return loaded;
    });
    throw ready;
  }
  try {
    return renderMarkdownBlocks(packages, blocks, source, {
      isStreaming,
      allowedProtocols,
      components: MARKDOWN_COMPONENTS,
    });
  } catch {
    return <PlainText source={source} />;
  }
}

export function Markdown({
  source,
  isStreaming = false,
  allowedProtocols,
  className,
  ...rest
}: MarkdownProps): ReactElement {
  return (
    <div
      data-slot="markdown"
      {...rest}
      className={cn(
        "prose-loopzero text-body-md text-foreground max-w-none min-w-0 leading-relaxed",
        // Models write long links and identifiers. `break-word` and not `anywhere`: the second one
        // lets a table column shrink to one letter.
        "[overflow-wrap:break-word]",
        // First/last child margin reset — fork from vercel/ai-elements
        "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        // Heading sizes use our typescale, not browser defaults
        "[&_h1]:text-title-lg [&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:font-semibold",
        "[&_h2]:text-title-md [&_h2]:mt-3 [&_h2]:mb-2 [&_h2]:font-semibold",
        "[&_h3]:text-body-lg [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:font-semibold",
        "[&_p]:my-2",
        "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5",
        "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5",
        "[&_li]:my-0.5",
        "[&_blockquote]:border-primary/40 [&_blockquote]:text-muted-foreground [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:pl-3",
        "[&_a:hover]:text-primary-deep [&_a]:text-primary [&_a]:underline",
        "[&_table]:w-full [&_table]:border-collapse",
        "[&_th]:border-border [&_th]:bg-muted/40 [&_th]:border [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left",
        "[&_td]:border-border [&_td]:border [&_td]:px-3 [&_td]:py-1.5",
        "[&_hr]:border-border [&_hr]:my-4",
        className,
      )}
    >
      <Suspense fallback={<PlainText source={source} />}>
        <MarkdownContent
          source={source}
          isStreaming={isStreaming}
          allowedProtocols={allowedProtocols}
        />
      </Suspense>
    </div>
  );
}
