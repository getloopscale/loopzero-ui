"use client";

import { CheckCircle2, CircleX, ShieldAlert } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export type HookEventResult = "ok" | "blocked" | "error";

export interface HookEventEntry {
  id: string;
  /** Hook event (e.g. PreToolUse). */
  event: string;
  /** Hook matcher (e.g. Bash). */
  matcher: string;
  /** What the hook command was. */
  command: string;
  result: HookEventResult;
  timestamp: string;
  /** Optional stderr/stdout snippet. */
  output?: string;
  /** Optional duration label, e.g. "120ms". */
  duration?: string;
}

interface HookEventLogProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  events: HookEventEntry[];
  /** Heading of the log. @default "Hook log" */
  title?: ReactNode;
}

const RESULT_CONFIG = {
  ok: { icon: CheckCircle2, color: "text-success", label: "hookEventLog.ok" },
  blocked: { icon: ShieldAlert, color: "text-warning", label: "hookEventLog.blocked" },
  error: { icon: CircleX, color: "text-destructive", label: "hookEventLog.error" },
} as const satisfies Record<HookEventResult, { label: MessageKey } & Record<string, unknown>>;

/**
 * HookEventLog — chronological list of hook firings, with result tone, the
 * command that ran, and an optional output preview.
 */
const HookEventLog = forwardRef<HTMLDivElement, HookEventLogProps>(
  ({ className, events, title, ...props }, ref) => {
    const t = useLabels();
    return (
      <section
        data-slot="hook-event-log"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="border-border/40 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b px-4 py-3">
          <h3 className="font-display text-title-md min-w-0 tracking-tight">
            {title === undefined ? t("hookEventLog.title") : title}
          </h3>
          {events.length > 0 ? (
            <span className="text-label text-muted-foreground font-mono">
              {t("hookEventLog.count", { count: events.length })}
            </span>
          ) : null}
        </header>
        <ol className="divide-border/30 divide-y">
          {events.map((evt) => {
            const cfg = RESULT_CONFIG[evt.result];
            const Icon = cfg.icon;
            return (
              <li
                key={evt.id}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 px-4 py-2.5"
              >
                <Icon aria-hidden="true" className={cn("mt-0.5 size-3.5 shrink-0", cfg.color)} />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="sr-only">{t(cfg.label)}</span>
                    <span className="text-code-sm text-foreground font-mono">{evt.event}</span>
                    <span className="text-code-sm text-muted-foreground font-mono">
                      matcher={evt.matcher}
                    </span>
                    {evt.duration ? (
                      <span className="text-label text-muted-foreground font-mono tabular-nums">
                        {evt.duration}
                      </span>
                    ) : null}
                    <span className="text-label text-muted-foreground ml-auto font-mono tabular-nums">
                      {evt.timestamp}
                    </span>
                  </p>
                  <p className="text-code-sm text-foreground font-mono">{evt.command}</p>
                  {evt.output ? (
                    <section
                      // biome-ignore lint/a11y/noNoninteractiveTabindex: a long output scrolls, and the keyboard has to reach it
                      tabIndex={0}
                      aria-label={t("hookEventLog.output", { command: evt.command })}
                      className="bg-muted/60 text-code-sm text-muted-foreground focus-visible:ring-ring mt-1 max-h-24 overflow-auto rounded-md px-2 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <pre className="whitespace-pre-wrap">{evt.output}</pre>
                    </section>
                  ) : null}
                </div>
              </li>
            );
          })}
          {events.length === 0 ? (
            <li className="text-body-sm text-muted-foreground px-4 py-8 text-center font-sans">
              {t("hookEventLog.empty")}
            </li>
          ) : null}
        </ol>
      </section>
    );
  },
);
HookEventLog.displayName = "HookEventLog";

export { HookEventLog };
