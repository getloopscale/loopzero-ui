import { CalendarClock, Webhook, Zap } from "lucide-react";
import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import { Badge } from "../../primitives/badge/index.js";
import { Button } from "../../primitives/button/index.js";
import { CopyButton } from "../../primitives/copy-button/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";

export type BotRoutineRunState = "queued" | "running" | "done" | "failed";

/** What starts a routine: the clock, a call to its link, or something that happens in an app. */
export type BotRoutineStart = "schedule" | "webhook" | "event";

const START_ICON = { schedule: CalendarClock, webhook: Webhook, event: Zap } as const;

export interface BotRoutine {
  id: string;
  /** What the bot is asked to do. */
  instruction: string;
  /** When it runs, in words: "Every weekday at 09:00", "When a pull request opens". */
  schedule: string;
  /** Draws an icon beside `schedule`, so routines that do not follow the clock stand out. */
  startsOn?: BotRoutineStart;
  /** The link that starts a `webhook` routine, with a button to copy it. */
  webhookUrl?: string;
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
  copyLink: string;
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
  copyLink: "Copy the link",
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
              const StartIcon = routine.startsOn ? START_ICON[routine.startsOn] : undefined;
              return (
                <li key={routine.id} className="grid gap-2 py-4" aria-busy={busy || undefined}>
                  <p
                    id={`routine-${routine.id}`}
                    className="whitespace-pre-wrap break-words text-body-md"
                  >
                    {routine.instruction}
                  </p>
                  <p className="flex min-w-0 items-start gap-1.5 text-body-sm text-muted-foreground">
                    {StartIcon ? (
                      <StartIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span className="min-w-0 break-words">
                      {[routine.schedule, routine.timezone, enabled ? undefined : text.paused]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </p>
                  {routine.webhookUrl ? (
                    <div className="flex min-w-0 max-w-md items-center gap-1 rounded-md bg-muted py-1 pr-1 pl-3">
                      <code className="min-w-0 flex-1 truncate text-code-sm">
                        {routine.webhookUrl}
                      </code>
                      <CopyButton
                        value={routine.webhookUrl}
                        aria-label={text.copyLink}
                        aria-describedby={`routine-${routine.id}`}
                      />
                    </div>
                  ) : null}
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
