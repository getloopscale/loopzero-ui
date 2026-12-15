import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn.js";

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

const STATES: Record<LaneState, { label: string; tone: LaneTone }> = {
  started: { label: "Started", tone: "primary" },
  blocked: { label: "Blocked", tone: "warning" },
  failed: { label: "Failed", tone: "destructive" },
  finished: { label: "Finished", tone: "success" },
};

const describeLane = (lane: Lane): { id: string; label: ReactNode; tone?: LaneTone } =>
  "state" in lane ? { id: lane.state, ...STATES[lane.state] } : lane;

/**
 * LaneBoard: a kanban board of the tasks agents work on. A lane is one of the four states of a task
 * (started, blocked, failed, finished), or one of the board's own with an `id`, a `label` and a `tone`.
 */
const LaneBoard = forwardRef<HTMLDivElement, LaneBoardProps>(
  ({ className, lanes, title, ...props }, ref) => (
    <section
      data-slot="lane-board"
      ref={ref}
      className={cn("grid gap-3", className)}
      aria-label="Agent lane board"
      {...props}
    >
      {title ? <h3 className="font-display text-title-md tracking-tight">{title}</h3> : null}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        {lanes.map((lane) => {
          const { id, label, tone = "neutral" } = describeLane(lane);
          const meta = TONES[tone];
          return (
            <div
              key={id}
              className="grid auto-rows-max gap-2 rounded-xl border border-border/40 bg-card p-3"
            >
              <header className="flex items-center justify-between px-1">
                <span
                  className={cn(
                    "font-mono text-label-caps uppercase tracking-wider",
                    meta.headerClass,
                  )}
                >
                  {label}
                </span>
                <span className="font-mono text-label text-muted-foreground tabular-nums">
                  {lane.cards.length}
                </span>
              </header>
              {lane.cards.length === 0 ? (
                <p className="rounded-md border border-border/40 border-dashed px-3 py-4 text-center font-sans text-body-sm text-muted-foreground">
                  empty
                </p>
              ) : (
                <ul className="grid gap-2">
                  {lane.cards.map((card) => (
                    <li
                      key={card.id}
                      className={cn("grid gap-1 rounded-md border p-3", meta.cardClass)}
                    >
                      <p className="font-medium text-body-sm text-foreground">{card.title}</p>
                      {card.description ? (
                        <p className="text-body-sm text-muted-foreground">{card.description}</p>
                      ) : null}
                      {card.footer ? (
                        <p className="font-mono text-label text-muted-foreground">{card.footer}</p>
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
  ),
);
LaneBoard.displayName = "LaneBoard";

export { LaneBoard };
