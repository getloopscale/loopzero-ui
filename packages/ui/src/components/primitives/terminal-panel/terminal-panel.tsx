"use client";

import { Terminal as TerminalIcon } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";

export interface TerminalLine {
  id: string;
  /**
   * Visual kind: command (prompted), stdout, stderr, ok (success), prompt (active line).
   */
  kind?: "command" | "stdout" | "stderr" | "ok" | "prompt";
  content: ReactNode;
}

interface TerminalPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Default: "Terminal". */
  title?: ReactNode;
  lines: TerminalLine[];
  /**
   * Optional prompt prefix for commands, defaults to "$".
   */
  promptPrefix?: string;
  /**
   * Live-region politeness for screen readers. Use `"polite"` when streaming
   * fresh output so assistive tech announces new lines without interrupting.
   * Default `"off"` for static / historical views.
   */
  live?: "off" | "polite";
}

const kindColor: Record<NonNullable<TerminalLine["kind"]>, string> = {
  command: "text-foreground",
  stdout: "text-muted-foreground",
  stderr: "text-destructive",
  ok: "text-success",
  prompt: "text-primary",
};

/**
 * TerminalPanel — minimal terminal output viewer.
 *
 * Visual: dark card with mono font, "$ " prefix on command lines, color-coded
 * stdout/stderr/success; stderr lines also carry a side bar. No interactivity (read-only) — pair with your own
 * pty/xterm for live shells if needed.
 */
const TerminalPanel = forwardRef<HTMLDivElement, TerminalPanelProps>(
  ({ className, title, lines, promptPrefix = "$", live = "off", ...props }, ref) => {
    const t = useLabels();
    // T4.1 (MF-4): suppress own aria-live when nested in container live region.
    const inLiveRegion = useInLiveRegion();
    const effectiveLive = inLiveRegion ? "off" : live;
    return (
      <div
        data-slot="terminal-panel"
        ref={ref}
        className={cn("border-border bg-card overflow-hidden rounded-xl border", className)}
        {...props}
      >
        <header className="border-border/40 flex items-center gap-2 border-b px-3 py-2">
          <TerminalIcon className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
          <span className="text-label-caps text-muted-foreground min-w-0 font-sans tracking-wider [overflow-wrap:anywhere] uppercase">
            {title === undefined ? t("terminalPanel.title") : title}
          </span>
        </header>
        {lines.length === 0 ? (
          <p className="text-code-sm text-muted-foreground px-3 py-2 font-mono">
            {t("terminalPanel.empty")}
          </p>
        ) : null}
        <ol
          className={cn(
            "text-code-sm grid gap-0.5 px-3 py-2 font-mono",
            lines.length === 0 && "sr-only",
          )}
          aria-live={effectiveLive}
          aria-atomic="false"
        >
          {lines.map((line) => {
            const kind = line.kind ?? "stdout";
            return (
              <li
                key={line.id}
                className={cn(
                  "min-w-0 [overflow-wrap:anywhere] whitespace-pre-wrap",
                  kindColor[kind],
                  kind === "stderr" && "border-destructive -ml-2 border-l-2 pl-1.5",
                )}
              >
                {kind === "command" ? (
                  <>
                    <span className="text-primary select-none">{promptPrefix} </span>
                    {line.content}
                  </>
                ) : kind === "prompt" ? (
                  <span className="motion-safe:animate-pulse">{line.content}</span>
                ) : kind === "stderr" ? (
                  <>
                    <span className="sr-only select-none">stderr:</span>
                    {line.content}
                  </>
                ) : (
                  line.content
                )}
              </li>
            );
          })}
        </ol>
      </div>
    );
  },
);
TerminalPanel.displayName = "TerminalPanel";

export { TerminalPanel };
