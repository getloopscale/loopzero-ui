"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";

type Variant = "text" | "code" | "json";

interface ToolResultProps extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant;
  /**
   * Pre-formatted content. For `code`/`json`, the component uses mono font
   * and preserves whitespace. For `text`, normal body font.
   */
  children: ReactNode;
}

/**
 * ToolResult — formatted output of a tool invocation.
 *
 * Three quick variants: plain text, code (monospace), json (monospace, tinted).
 * Code and json keep their line breaks and scroll sideways inside the block.
 * Always rendered as a `<div>` for predictable prop typing; code/json variants
 * wrap children in `<pre>` internally.
 */
const ToolResult = forwardRef<HTMLDivElement, ToolResultProps>(
  ({ className, variant = "text", children, ...props }, ref) => {
    const t = useLabels();
    if (variant === "text") {
      return (
        <div
          data-slot="tool-result"
          ref={ref}
          className={cn(
            "text-body-sm text-muted-foreground min-w-0 [overflow-wrap:anywhere]",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      );
    }
    return (
      <div data-slot="tool-result" ref={ref} className={cn("min-w-0", className)} {...props}>
        <pre
          {...scrollRegion(t("toolResult.output"))}
          className={cn(
            "text-code-sm overflow-x-auto font-mono whitespace-pre",
            SCROLL_REGION_FOCUS,
            variant === "json" ? "text-primary" : "text-foreground",
          )}
        >
          {children}
        </pre>
      </div>
    );
  },
);
ToolResult.displayName = "ToolResult";

export { ToolResult };
