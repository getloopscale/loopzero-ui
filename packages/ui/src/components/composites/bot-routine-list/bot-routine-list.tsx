import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import { Badge } from "../../primitives/badge/index.js";
import { Button } from "../../primitives/button/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";

export type BotRoutineRunState = "queued" | "running" | "done" | "failed";

export interface BotRoutine {
  id: string;
  /** What the bot is asked to do. */
  instruction: string;
  /** When it runs, in words: "Every weekday at 09:00". */
  schedule: string;
  timezone?: string;
  /** A paused routine keeps its schedule and does not run. Default true. */
  enabled?: boolean;
  lastRun?: {
    state: BotRoutineRunState;
    /** When it ran, already formatted. */
    at?: ReactNode;
    /** Why it failed. */
    error?: string;
  };
}

export interface BotRoutineListLabels {
  list: string;
  run: string;
  pause: string;
  resume: string;
  remove: string;
  paused: string;
  emptyTitle: string;
  emptyDescription: string;
  states: Record<BotRoutineRunState, string>;
}

const DEFAULT_LABELS: BotRoutineListLabels = {
  list: "Routines",
  run: "Run now",
  pause: "Pause",
  resume: "Resume",
  remove: "Remove",
  paused: "Paused",
  emptyTitle: "No routines yet",
  emptyDescription: "A routine is something the bot does on a schedule, without being asked.",
  states: { queued: "Queued", running: "Running", done: "Done", failed: "Failed" },
};

const STATE_VARIANT = {
  queued: "default",
  running: "primary",
  done: "success",
  failed: "destructive",
} as const;

export interface BotRoutineListProps extends HTMLAttributes<HTMLDivElement> {
  routines: BotRoutine[];
  /** Each action shows its button only when it is given. */
  onRun?: (id: string) => void;
  onEnabledChange?: (id: string, enabled: boolean) => void;
  onRemove?: (id: string) => void;
  /** Id of the routine an action is running on. Its buttons wait. */
  pendingId?: string;
  labels?: Partial<BotRoutineListLabels>;
}

/** BotRoutineList: what a bot does by itself, when, and how the last run went. */
const BotRoutineList = forwardRef<HTMLDivElement, BotRoutineListProps>(
  ({ className, routines, onRun, onEnabledChange, onRemove, pendingId, labels, ...props }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    return (
      <div data-slot="bot-routine-list" ref={ref} className={cn("min-w-0", className)} {...props}>
        {routines.length === 0 ? (
          <EmptyState
            title={text.emptyTitle}
            description={text.emptyDescription}
            className="border-0 bg-transparent px-4 py-8"
          />
        ) : (
          <ul aria-label={text.list} className="divide-y divide-border">
            {routines.map((routine) => {
              const enabled = routine.enabled !== false;
              const busy = routine.id === pendingId;
              const { lastRun } = routine;
              return (
                <li key={routine.id} className="grid gap-2 py-4" aria-busy={busy || undefined}>
                  <p
                    id={`routine-${routine.id}`}
                    className="whitespace-pre-wrap break-words text-body-md"
                  >
                    {routine.instruction}
                  </p>
                  <p className="text-body-sm text-muted-foreground">
                    {[routine.schedule, routine.timezone, enabled ? undefined : text.paused]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {lastRun ? (
                    <div className="flex min-w-0 flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
                      <Badge size="sm" variant={STATE_VARIANT[lastRun.state]}>
                        {text.states[lastRun.state]}
                      </Badge>
                      {lastRun.at ? <span>{lastRun.at}</span> : null}
                      {lastRun.error ? (
                        <span className="min-w-0 break-words text-foreground">{lastRun.error}</span>
                      ) : null}
                    </div>
                  ) : null}
                  {onRun || onEnabledChange || onRemove ? (
                    <div className="flex flex-wrap gap-2">
                      {onRun ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy}
                          aria-describedby={`routine-${routine.id}`}
                          onClick={() => onRun(routine.id)}
                        >
                          {text.run}
                        </Button>
                      ) : null}
                      {onEnabledChange ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          aria-describedby={`routine-${routine.id}`}
                          onClick={() => onEnabledChange(routine.id, !enabled)}
                        >
                          {enabled ? text.pause : text.resume}
                        </Button>
                      ) : null}
                      {onRemove ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          aria-describedby={`routine-${routine.id}`}
                          onClick={() => onRemove(routine.id)}
                        >
                          {text.remove}
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  },
);
BotRoutineList.displayName = "BotRoutineList";

export { BotRoutineList };
