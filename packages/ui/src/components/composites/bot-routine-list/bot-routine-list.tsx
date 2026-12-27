"use client";

import { CalendarClock, Webhook, Zap } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId, useImperativeHandle, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { useFocusAfterRemoval } from "../../../lib/bot-face/use-kept-focus.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Badge } from "../../primitives/badge/index.js";
import { Button } from "../../primitives/button/index.js";
import { CopyButton } from "../../primitives/copy-button/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";
import { BotListStatus } from "../bot-roster/bot-list-status.js";
import { ConfirmAction } from "../bot-roster/confirm-action.js";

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
  /** The question before a routine is removed. */
  removeTitle?: string;
  removing?: string;
  removeCancel?: string;
  loading?: string;
  loadError?: string;
  retry?: string;
  emptyTitle: string;
  emptyDescription: string;
  states: Record<BotRoutineRunState, string>;
  /** Said in the row when its action fails, before the reason. */
  runError?: string;
  changeError?: string;
  removeError?: string;
}

const defaultLabels = (t: ReturnType<typeof useLabels>): Required<BotRoutineListLabels> => ({
  list: t("botRoutineList.list"),
  run: t("botRoutineList.run"),
  pause: t("botRoutineList.pause"),
  resume: t("botRoutineList.resume"),
  remove: t("botRoutineList.remove"),
  copyLink: t("botRoutineList.copyLink"),
  paused: t("botRoutineList.paused"),
  loading: t("botRoutineList.loading"),
  loadError: t("botRoutineList.loadError"),
  retry: t("bot.retry"),
  emptyTitle: t("botRoutineList.emptyTitle"),
  emptyDescription: t("botRoutineList.emptyDescription"),
  states: {
    queued: t("botRoutineList.queued"),
    running: t("botRoutineList.running"),
    done: t("botRoutineList.done"),
    failed: t("botRoutineList.failed"),
  },
  runError: t("botRoutineList.runError"),
  changeError: t("botRoutineList.changeError"),
  removeError: t("botRoutineList.removeError"),
  removeTitle: t("botRoutineList.removeTitle"),
  removing: t("botRoutineList.removing"),
  removeCancel: t("bot.keep"),
});

const STATE_VARIANT = {
  queued: "default",
  running: "primary",
  done: "success",
  failed: "destructive",
} as const;

export interface BotRoutineListProps extends HTMLAttributes<HTMLDivElement> {
  routines: BotRoutine[];
  /**
   * Each action shows its button only when it is given. The buttons of the row wait for a promise,
   * and a rejection shows its message there.
   */
  onRun?: (id: string) => void | Promise<void>;
  onEnabledChange?: (id: string, enabled: boolean) => void | Promise<void>;
  onRemove?: (id: string) => void | Promise<void>;
  /** Id of the routine an action is running on, for an app that keeps track itself. Its buttons wait. */
  pendingId?: string;
  loading?: boolean;
  /** Why the list did not load. Shown in place of the list. */
  error?: string;
  onRetry?: () => void;
  labels?: Partial<BotRoutineListLabels>;
}

type RowProps = Pick<BotRoutineListProps, "onRun" | "onEnabledChange" | "onRemove"> & {
  routine: BotRoutine;
  held: boolean;
  text: Required<BotRoutineListLabels>;
};

function RoutineRow({ routine, held, onRun, onEnabledChange, onRemove, text }: RowProps) {
  const id = useId();
  const { pending, error, run } = useBotAction();
  const [failure, setFailure] = useState("");
  const act = (what: string, action: () => unknown) => {
    setFailure(what);
    run(action);
  };
  const enabled = routine.enabled !== false;
  const busy = held || pending;
  const { lastRun } = routine;
  const StartIcon = routine.startsOn ? START_ICON[routine.startsOn] : undefined;
  return (
    <li className="grid grid-cols-1 gap-2 py-4" aria-busy={busy || undefined}>
      <p id={id} className="text-body-md whitespace-pre-wrap">
        {routine.instruction}
      </p>
      <p className="text-body-sm text-muted-foreground flex min-w-0 items-start gap-1.5">
        {StartIcon ? <StartIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : null}
        <span className="flex min-w-0 flex-wrap gap-x-3">
          <span>{routine.schedule}</span>{" "}
          {routine.timezone ? <span>{routine.timezone}</span> : null}{" "}
          {enabled ? null : <span>{text.paused}</span>}
        </span>
      </p>
      {routine.webhookUrl ? (
        <div className="bg-muted flex max-w-md min-w-0 items-center gap-1 rounded-md py-1 pr-1 pl-3">
          <code title={routine.webhookUrl} className="text-code-sm min-w-0 flex-1 truncate">
            {routine.webhookUrl}
          </code>
          <CopyButton
            value={routine.webhookUrl}
            aria-label={text.copyLink}
            aria-describedby={id}
            className="min-h-6 shrink-0"
          />
        </div>
      ) : null}
      {/* Always on the page, so a run that starts or ends is announced; empty, it takes no room. */}
      <div
        role="status"
        className="text-body-sm text-muted-foreground flex min-w-0 flex-wrap items-center gap-2 empty:-mt-2"
      >
        {lastRun ? (
          <Badge size="sm" variant={STATE_VARIANT[lastRun.state]}>
            {text.states[lastRun.state]}
          </Badge>
        ) : null}
        {lastRun?.at ? <span className="min-w-0">{lastRun.at}</span> : null}
        {lastRun?.error ? <span className="text-foreground min-w-0">{lastRun.error}</span> : null}
      </div>
      {onRun || onEnabledChange || onRemove ? (
        <div className="flex flex-wrap gap-2">
          {onRun ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={busy}
              aria-describedby={id}
              onClick={() => act(text.runError, () => onRun(routine.id))}
            >
              {text.run}
            </Button>
          ) : null}
          {onEnabledChange ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              aria-describedby={id}
              onClick={() => act(text.changeError, () => onEnabledChange(routine.id, !enabled))}
            >
              {enabled ? text.pause : text.resume}
            </Button>
          ) : null}
          {onRemove ? (
            <ConfirmAction
              label={text.remove}
              describedBy={id}
              disabled={busy}
              title={text.removeTitle ?? ""}
              description={routine.instruction}
              confirm={text.remove}
              confirming={text.removing ?? text.remove}
              cancel={text.removeCancel ?? ""}
              failed={text.removeError}
              onConfirm={() => onRemove(routine.id)}
            />
          ) : null}
        </div>
      ) : null}
      <ActionError what={failure} reason={error} />
    </li>
  );
}

/** BotRoutineList: what a bot does by itself, when, and how the last run went. */
const BotRoutineList = forwardRef<HTMLDivElement, BotRoutineListProps>(
  (
    {
      className,
      routines,
      loading,
      error,
      onRetry,
      onRun,
      onEnabledChange,
      onRemove,
      pendingId,
      labels,
      ...props
    },
    ref,
  ) => {
    const text = { ...defaultLabels(useLabels()), ...labels };
    const { root, removing } = useFocusAfterRemoval(routines.map((routine) => routine.id));
    useImperativeHandle(ref, () => root.current as HTMLDivElement, [root]);
    return (
      <div
        data-slot="bot-routine-list"
        ref={root}
        tabIndex={-1}
        className={cn("min-w-0 [overflow-wrap:anywhere] outline-none", className)}
        {...props}
      >
        {error || loading ? (
          <BotListStatus
            error={error}
            onRetry={onRetry}
            text={{
              loading: text.loading ?? "",
              error: text.loadError ?? "",
              retry: text.retry ?? "",
            }}
          />
        ) : routines.length === 0 ? (
          <EmptyState
            title={text.emptyTitle}
            description={text.emptyDescription}
            className="border-0 bg-transparent px-4 py-8"
          />
        ) : (
          <ul aria-label={text.list} className="divide-border divide-y">
            {routines.map((routine) => (
              <RoutineRow
                key={routine.id}
                routine={routine}
                held={routine.id === pendingId}
                onRun={onRun}
                onEnabledChange={onEnabledChange}
                onRemove={
                  onRemove &&
                  ((id) => {
                    removing(id);
                    return onRemove(id);
                  })
                }
                text={text}
              />
            ))}
          </ul>
        )}
      </div>
    );
  },
);
BotRoutineList.displayName = "BotRoutineList";

export { BotRoutineList };
