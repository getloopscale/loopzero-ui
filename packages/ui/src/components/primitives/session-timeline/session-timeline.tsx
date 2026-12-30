"use client";

import { Brain, ChevronRight, Clock, Coins, MessageSquare } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { type MessageKey, useI18n } from "../../../lib/i18n/index.js";

export type SessionStatus = "active" | "completed" | "failed" | "aborted";

export interface SessionSummary {
  id: string;
  /** Friendly title (often the first user message). */
  title: string;
  /** ISO timestamp / friendly date label. */
  startedAt: string;
  duration?: string;
  status: SessionStatus;
  /** Agent/model that ran the session. */
  model?: string;
  /** Total tokens consumed (formatted, e.g. "35.7k"). */
  tokens?: string;
  /** Total cost (USD). */
  cost?: number;
  /** Number of messages in the session. */
  messageCount?: number;
}

interface SessionTimelineProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  sessions: SessionSummary[];
  /** Title above the list. Default "Recent sessions". */
  title?: ReactNode;
  /** Fires when a row is clicked. */
  onOpen?: (id: string) => void;
}

const STATUS_CLASS: Record<SessionStatus, string> = {
  active: "border-primary/40 bg-card text-primary",
  completed: "border-success/40 bg-card text-success",
  failed: "border-destructive/40 bg-card text-destructive",
  aborted: "border-border bg-muted text-muted-foreground",
};

const STATUS_LABEL = {
  active: "sessionTimeline.active",
  completed: "sessionTimeline.completed",
  failed: "sessionTimeline.failed",
  aborted: "sessionTimeline.aborted",
} as const satisfies Record<SessionStatus, MessageKey>;

/**
 * SessionTimeline — historical view of past agent sessions with per-row
 * tokens / cost / duration / status. Click a row to open the full session.
 */
const SessionTimeline = forwardRef<HTMLDivElement, SessionTimelineProps>(
  ({ className, sessions, title, onOpen, ...props }, ref) => {
    const { t, formatNumber } = useI18n();
    const heading = title === undefined ? t("sessionTimeline.title") : title;
    return (
      <section
        data-slot="session-timeline"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border [overflow-wrap:anywhere]",
          className,
        )}
        aria-label={t("sessionTimeline.name")}
        {...props}
      >
        {heading ? (
          <header className="border-border flex flex-wrap items-baseline justify-between gap-x-3 border-b px-4 py-3">
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
            {sessions.length > 0 ? (
              <span className="text-label text-muted-foreground min-w-0">
                {t("sessionTimeline.count", { count: sessions.length })}
              </span>
            ) : null}
          </header>
        ) : null}
        <ul className="divide-border divide-y">
          {sessions.map((s) => {
            const RowTag = onOpen ? "button" : "div";
            return (
              <li key={s.id}>
                <RowTag
                  type={onOpen ? "button" : undefined}
                  onClick={onOpen ? () => onOpen(s.id) : undefined}
                  className={cn(
                    "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left",
                    onOpen &&
                      "hover:bg-muted/40 focus-visible:ring-ring cursor-pointer focus-visible:rounded-xl focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
                  )}
                >
                  <span className="block min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-body-sm text-foreground min-w-0 font-medium">
                        {s.title}
                      </span>
                      <span
                        className={cn(
                          "inline-flex max-w-full items-center rounded-full border px-2 py-0.5",
                          "text-label-caps font-mono tracking-normal",
                          STATUS_CLASS[s.status],
                        )}
                      >
                        {t(STATUS_LABEL[s.status])}
                      </span>
                    </span>
                    <span className="text-label text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex min-w-0 items-center gap-1">
                        <Clock className="size-3.5 shrink-0" aria-hidden="true" />{" "}
                        <span className="min-w-0">
                          {s.startedAt}
                          {s.duration ? (
                            <>
                              {" "}
                              <span className="ms-2">{s.duration}</span>
                            </>
                          ) : null}
                        </span>
                      </span>
                      {s.model ? (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <Brain className="size-3.5 shrink-0" aria-hidden="true" /> {s.model}
                        </span>
                      ) : null}
                      {s.tokens ? (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <Coins className="size-3.5 shrink-0" aria-hidden="true" />{" "}
                          {t("sessionTimeline.tokens", { tokens: s.tokens })}
                        </span>
                      ) : null}
                      {s.cost !== undefined ? (
                        <span className="tabular-nums">
                          {formatNumber(s.cost, {
                            style: "currency",
                            currency: "USD",
                            useGrouping: false,
                            // Two decimals would write a cost under a cent as $0.00.
                            ...(s.cost > 0 && s.cost < 0.01 ? { maximumSignificantDigits: 2 } : {}),
                          })}
                        </span>
                      ) : null}
                      {s.messageCount !== undefined ? (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />{" "}
                          <span aria-hidden="true">{s.messageCount}</span>
                          <span className="sr-only">
                            {t("sessionTimeline.messages", { count: s.messageCount })}
                          </span>
                        </span>
                      ) : null}
                    </span>
                  </span>
                  {onOpen ? (
                    <ChevronRight
                      className="text-muted-foreground size-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : null}
                </RowTag>
              </li>
            );
          })}
          {sessions.length === 0 ? (
            <li className="text-body-sm text-muted-foreground px-4 py-8 text-center font-sans">
              {t("sessionTimeline.empty")}
            </li>
          ) : null}
        </ul>
      </section>
    );
  },
);
SessionTimeline.displayName = "SessionTimeline";

export { SessionTimeline };
