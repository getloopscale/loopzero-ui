"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";
import { CopyButton } from "../../primitives/copy-button/index.js";

/**
 * CodeBlock — terminal command / code snippet surface.
 *
 * Pre-rendered code block with optional terminal "$ " prefix per line,
 * optional caption (file name), and optional CopyButton at the top right.
 * The CopyButton receives the RAW `code` (without the visual "$ " prefix),
 * so consumers paste only the executable command.
 *
 * @example
 *   <CodeBlock code="loopzero deploy" terminal copyable />
 *   <CodeBlock code={dotenv} caption=".env.local" copyable />
 *
 * `language` is reserved for future syntax highlighting (v1: ignored).
 */
export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Code content. Can be multiline. When it is empty the block says so. */
  code: string;
  /** Language hint (forward-compat; v1 ignored). */
  language?: string;
  /** When true, prefix each line with "$ " for shell commands. */
  terminal?: boolean;
  /** Show inline CopyButton in top-right. */
  copyable?: boolean;
  /** Optional caption above block (e.g. ".env.local"). */
  caption?: ReactNode;
}

const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  ({ className, code, language: _language, terminal, copyable, caption, ...props }, ref) => {
    const t = useLabels();
    const lines = code.split(/\r?\n/);

    // Beside the code, not over it: a long line would run under the button.
    const copy =
      copyable && code !== "" ? (
        <CopyButton
          value={code}
          aria-label={t("codeBlock.copyCode")}
          className={cn("shrink-0", caption === undefined ? "m-2" : "-my-0.5")}
        />
      ) : null;

    return (
      <div
        data-slot="code-block"
        ref={ref}
        className={cn(
          "border-border/40 bg-muted/40 text-body-sm relative min-w-0 rounded-lg border font-mono",
          className,
        )}
        {...props}
      >
        {caption !== undefined ? (
          <div className="border-border/40 text-label text-muted-foreground flex items-start gap-2 border-b py-1.5 pr-2 pl-3 font-sans">
            <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{caption}</div>
            {copy}
          </div>
        ) : null}
        {code === "" ? (
          <p className="text-muted-foreground p-3 font-sans">{t("codeBlock.empty")}</p>
        ) : (
          <div className="flex items-start">
            <pre
              {...scrollRegion(typeof caption === "string" ? caption : t("codeBlock.code"))}
              className={cn(
                SCROLL_REGION_FOCUS,
                "text-foreground min-w-0 flex-1 overflow-x-auto rounded-lg p-3",
              )}
            >
              {terminal ? (
                <code>
                  {lines.map((line, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: code lines are positional; reorder requires consumer recompute.
                    <span key={i} className="block whitespace-pre">
                      <span className="text-muted-foreground select-none">$ </span>
                      {line}
                    </span>
                  ))}
                </code>
              ) : (
                <code>{code}</code>
              )}
            </pre>
            {caption === undefined ? copy : null}
          </div>
        )}
      </div>
    );
  },
);
CodeBlock.displayName = "CodeBlock";

export { CodeBlock };
