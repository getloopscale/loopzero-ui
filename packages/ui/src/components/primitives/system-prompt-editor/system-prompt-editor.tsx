"use client";

import { RotateCcw, ScrollText } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId, useRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { useI18n } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

interface SystemPromptEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Vendor / default system prompt (read-only). */
  defaultPrompt: string;
  /** Current override; pass empty string for "use default". */
  override: string;
  onOverrideChange: (next: string) => void;
  /** Approximate token count for the active prompt. */
  tokenEstimate?: number;
  /** Heading of the editor, and the name of its text field. @default "System prompt" */
  title?: ReactNode;
}

/**
 * SystemPromptEditor — surface the agent's system prompt with a clear
 * "vendor default" vs "user override" toggle.
 *
 * Behavior:
 *   - When override is empty, the textarea shows the default (greyed out,
 *     editable starts blank).
 *   - When user types, override takes effect.
 *   - "Reset to default" wipes the override.
 *
 * Critical for transparency: a user must be able to see and edit the prompt.
 */
const SystemPromptEditor = forwardRef<HTMLDivElement, SystemPromptEditorProps>(
  (
    { className, defaultPrompt, override, onOverrideChange, tokenEstimate, title, ...props },
    ref,
  ) => {
    const t = useLabels();
    const { formatNumber } = useI18n();
    const titleId = useId();
    const fieldRef = useRef<HTMLTextAreaElement>(null);
    const usingOverride = override.length > 0;
    const [showDefault, setShowDefault] = useState(false);

    return (
      <section
        data-slot="system-prompt-editor"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="border-border/40 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <ScrollText className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            <h3 id={titleId} className="font-display text-title-md min-w-0 tracking-tight">
              {title === undefined ? t("systemPromptEditor.title") : title}
            </h3>
            <span
              className={cn(
                "text-label inline-flex items-center rounded-full border px-2 py-0.5 font-mono tracking-wider uppercase",
                usingOverride
                  ? "border-primary/40 bg-card text-primary"
                  : "border-border/40 bg-muted text-muted-foreground",
              )}
            >
              {t(usingOverride ? "systemPromptEditor.override" : "systemPromptEditor.default")}
            </span>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {tokenEstimate !== undefined ? (
              <span className="text-label text-muted-foreground font-mono tabular-nums">
                {t("systemPromptEditor.tokens", {
                  count: tokenEstimate,
                  amount: formatNumber(tokenEstimate, { maximumFractionDigits: 0 }),
                })}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setShowDefault((v) => !v)}
              aria-expanded={showDefault}
              className="text-label text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring min-h-6 rounded-md px-2 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none"
            >
              {t(showDefault ? "systemPromptEditor.hideDefault" : "systemPromptEditor.showDefault")}
            </button>
            {usingOverride ? (
              <button
                type="button"
                onClick={() => {
                  onOverrideChange("");
                  // This button goes away with the override, and would drop the focus.
                  fieldRef.current?.focus();
                }}
                className="text-label text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:ring-ring inline-flex min-h-6 items-center gap-1 rounded-md px-2 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none"
              >
                <RotateCcw className="size-3 shrink-0" aria-hidden="true" />{" "}
                {t("systemPromptEditor.reset")}
              </button>
            ) : null}
          </div>
        </header>

        {showDefault ? (
          <section
            // biome-ignore lint/a11y/noNoninteractiveTabindex: a long prompt scrolls, and the keyboard has to reach it
            tabIndex={0}
            aria-label={t("systemPromptEditor.default")}
            className="border-border/40 bg-muted/40 text-code-sm text-muted-foreground focus-visible:ring-ring max-h-48 overflow-auto border-b px-4 py-3 font-mono focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
          >
            <pre className="whitespace-pre-wrap">{defaultPrompt}</pre>
          </section>
        ) : null}

        <textarea
          ref={fieldRef}
          aria-labelledby={titleId}
          value={override}
          onChange={(e) => onOverrideChange(e.target.value)}
          placeholder={usingOverride ? "" : t("systemPromptEditor.placeholder")}
          rows={8}
          className={cn(
            "text-code-md text-foreground block w-full resize-y rounded-b-xl bg-transparent px-4 py-3 font-mono",
            "placeholder:text-muted-foreground",
            "focus-visible:ring-ring focus:outline-none focus-visible:ring-2 focus-visible:ring-inset",
          )}
        />
      </section>
    );
  },
);
SystemPromptEditor.displayName = "SystemPromptEditor";

export { SystemPromptEditor };
