"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export type LaneState = "started" | "blocked" | "failed" | "finished";

export interface LaneCard {
  id: string;
  /** Card title (e.g. task name). */
  title: ReactNode;
  /** Optional description / preview. */
  description?: ReactNode;
  /** Optional footer / metadata row. */
  footer?: ReactNode;
}

export type LaneTone = "neutral" | "primary" | "warning" | "destructive" | "success";

/** A lane of the board's own, such as a phase of its work. */
export interface CustomLane {
  id: string;
  label: ReactNode;
  /** Color of the label and the cards. Default `neutral`. */
  tone?: LaneTone;
  cards: LaneCard[];
}

/** One of the four states of a task, whose label and color come with it. */
export interface StateLane {
  state: LaneState;
  cards: LaneCard[];
}

export type Lane = StateLane | CustomLane;

interface LaneBoardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  lanes: Lane[];
  title?: ReactNode;
}

const TONES: Record<LaneTone, { headerClass: string; cardClass: string }> = {
  neutral: { headerClass: "text-foreground", cardClass: "border-border/40 bg-muted/30" },
  primary: { headerClass: "text-primary", cardClass: "border-primary/30 bg-primary/5" },
  warning: { headerClass: "text-warning", cardClass: "border-warning/40 bg-warning/5" },
  destructive: {
    headerClass: "text-destructive",
    cardClass: "border-destructive/40 bg-destructive/5",
  },
  success: { headerClass: "text-success", cardClass: "border-success/40 bg-success/5" },
};

const STATES: Record<LaneState, { label: MessageKey; tone: LaneTone }> = {
  started: { label: "laneBoard.started", tone: "primary" },
  blocked: { label: "laneBoard.blocked", tone: "warning" },
  failed: { label: "laneBoard.failed", tone: "destructive" },
  finished: { label: "laneBoard.finished", tone: "success" },
};

const describeLane = (
  lane: Lane,
  t: ReturnType<typeof useLabels>,
): { id: string; label: ReactNode; tone?: LaneTone } => {
  if (!("state" in lane)) return lane;
  const { label, tone } = STATES[lane.state];
  return { id: lane.state, label: t(label), tone };
};

/**
 * LaneBoard: a kanban board of the tasks agents work on. A lane is one of the four states of a task
 * (started, blocked, failed, finished), or one of the board's own with an `id`, a `label` and a `tone`.
 */
const LaneBoard = forwardRef<HTMLDivElement, LaneBoardProps>(
  ({ className, lanes, title, ...props }, ref) => {
    const t = useLabels();
    return (
      <section
        data-slot="lane-board"
        ref={ref}
        className={cn("grid grid-cols-1 gap-3 [overflow-wrap:anywhere]", className)}
        aria-label={t("laneBoard.name")}
        {...props}
      >
        {title ? <h3 className="font-display text-title-md tracking-tight">{title}</h3> : null}
        {lanes.length === 0 ? (
          <p className="border-border/60 bg-muted/30 text-body-sm text-muted-foreground rounded-xl border border-dashed px-4 py-8 text-center font-sans">
            {t("laneBoard.empty")}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {lanes.map((lane) => {
            const { id, label, tone = "neutral" } = describeLane(lane, t);
            const meta = TONES[tone];
            return (
              <div
                key={id}
                className="border-border/40 bg-card grid auto-rows-max grid-cols-1 gap-2 rounded-xl border p-3"
              >
                <header className="flex items-center justify-between gap-2 px-1">
                  <span
                    className={cn(
                      "text-label-caps min-w-0 font-mono tracking-wider uppercase",
                      meta.headerClass,
                    )}
                  >
                    {label}
                  </span>
                  <span className="text-label text-muted-foreground font-mono tabular-nums">
                    {lane.cards.length}
                  </span>
                </header>
                {lane.cards.length === 0 ? (
                  <p className="border-border/40 text-body-sm text-muted-foreground rounded-md border border-dashed px-3 py-4 text-center font-sans">
                    {t("laneBoard.emptyLane")}
                  </p>
                ) : (
                  <ul className="grid grid-cols-1 gap-2">
                    {lane.cards.map((card) => (
                      <li
                        key={card.id}
                        className={cn(
                          "grid grid-cols-1 gap-1 rounded-md border p-3",
                          meta.cardClass,
                        )}
                      >
                        <p className="text-body-sm text-foreground font-medium">{card.title}</p>
                        {card.description ? (
                          <p className="text-body-sm text-muted-foreground">{card.description}</p>
                        ) : null}
                        {card.footer ? (
                          <p className="text-label text-muted-foreground font-mono">
                            {card.footer}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  },
);
LaneBoard.displayName = "LaneBoard";

export { LaneBoard };
