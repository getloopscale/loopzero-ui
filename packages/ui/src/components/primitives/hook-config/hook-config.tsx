"use client";

import { Plus, Trash2, Zap } from "lucide-react";
import type { FormEvent, HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId, useRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

export type HookEvent =
  "PreToolUse" | "PostToolUse" | "UserPromptSubmit" | "Stop" | "SessionStart" | "SessionEnd";

export interface HookEntry {
  id: string;
  event: HookEvent;
  /** Tool matcher (e.g. "Bash", "Write", "*"). */
  matcher: string;
  /** Shell command to run. */
  command: string;
  enabled?: boolean;
}

const HOOK_EVENTS: HookEvent[] = [
  "PreToolUse",
  "PostToolUse",
  "UserPromptSubmit",
  "Stop",
  "SessionStart",
  "SessionEnd",
];

interface HookConfigProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
  hooks: HookEntry[];
  /** The command clears when it resolves. A rejection keeps it and shows its message. */
  onAdd?: (hook: Omit<HookEntry, "id">) => void | Promise<void>;
  onRemove?: (id: string) => void | Promise<void>;
  onToggle?: (id: string, enabled: boolean) => void | Promise<void>;
  /** Heading of the panel. @default "Hooks" */
  title?: ReactNode;
}

type RowProps = { hook: HookEntry } & Pick<HookConfigProps, "onRemove" | "onToggle">;

function HookRow({ hook, onRemove, onToggle }: RowProps) {
  const t = useLabels();
  const nameId = useId();
  const { pending, error, run } = useAsyncAction();
  const enabled = hook.enabled ?? true;
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
      <span
        id={nameId}
        className="text-code-sm flex min-w-0 shrink-0 basis-64 flex-wrap gap-x-3 font-mono"
      >
        <span className={cn("w-36", enabled ? "text-foreground" : "text-muted-foreground")}>
          {hook.event}
        </span>{" "}
        <span className="text-muted-foreground min-w-0 flex-1">{hook.matcher}</span>
      </span>
      <span
        className={cn(
          "text-code-sm min-w-0 grow basis-40 font-mono",
          enabled ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {hook.command}
      </span>
      <span className="ml-auto flex items-center gap-3">
        {onToggle ? (
          <button
            type="button"
            onClick={() => run(() => onToggle(hook.id, !enabled))}
            aria-pressed={enabled}
            aria-describedby={nameId}
            aria-disabled={pending || undefined}
            className={cn(
              "text-label-caps min-h-7 rounded-full border px-2.5 py-0.5 font-mono tracking-normal transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60",
              enabled
                ? "border-success/40 bg-card text-success hover:border-success"
                : "border-border bg-muted text-muted-foreground hover:border-muted-foreground",
            )}
          >
            {t(enabled ? "hookConfig.on" : "hookConfig.off")}
          </button>
        ) : enabled ? null : (
          <span className="border-border bg-muted text-label-caps text-muted-foreground rounded-full border px-2.5 py-0.5 font-mono tracking-normal">
            {t("hookConfig.off")}
          </span>
        )}
        {onRemove ? (
          <button
            type="button"
            onClick={() => run(() => onRemove(hook.id))}
            aria-label={t("hookConfig.remove", { event: hook.event, matcher: hook.matcher })}
            aria-disabled={pending || undefined}
            className="text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:ring-ring inline-grid size-7 shrink-0 place-items-center rounded-md focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </span>
      {error ? (
        <p role="alert" className="text-body-sm text-destructive basis-full">
          {t("cardAction.failed", { reason: error })}
        </p>
      ) : null}
    </li>
  );
}

/**
 * HookConfig — editor for lifecycle hooks (PreToolUse, PostToolUse, Stop…).
 *
 * Mirrors Claude Code's settings.json hooks but visual. Each row is an
 * { event × matcher × command } triple with on/off toggle.
 */
const HookConfig = forwardRef<HTMLDivElement, HookConfigProps>(
  ({ className, hooks, onAdd, onRemove, onToggle, title, ...props }, ref) => {
    const t = useLabels();
    const [event, setEvent] = useState<HookEvent>("PreToolUse");
    const [matcher, setMatcher] = useState("*");
    const [command, setCommand] = useState("");
    const commandRef = useRef<HTMLInputElement>(null);
    const { pending, error, run } = useAsyncAction();

    const submit = async (submitted: FormEvent) => {
      submitted.preventDefault();
      if (!command.trim() || pending) return;
      const added = await run(() =>
        onAdd?.({ event, matcher: matcher.trim() || "*", command: command.trim() }),
      );
      if (!added) return;
      setCommand("");
      // The Add button turns off with an empty command, and would drop the focus.
      commandRef.current?.focus();
    };

    return (
      <section
        data-slot="hook-config"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="border-border flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Zap className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-title-md min-w-0 tracking-tight">
              {title === undefined ? t("hookConfig.title") : title}
            </h3>
          </div>
          {hooks.length > 0 ? (
            <span className="text-label text-muted-foreground">
              {t("hookConfig.count", { count: hooks.length })}
            </span>
          ) : null}
        </header>

        {onAdd ? (
          <form
            className="border-border flex flex-wrap items-center gap-2 border-b px-4 py-3"
            onSubmit={submit}
          >
            <select
              value={event}
              onChange={(e) => setEvent(e.target.value as HookEvent)}
              aria-label={t("hookConfig.event")}
              className="border-muted-foreground/75 bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] min-w-0 grow basis-36 rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            >
              {HOOK_EVENTS.map((evt) => (
                <option key={evt} value={evt}>
                  {evt}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={matcher}
              onChange={(e) => setMatcher(e.target.value)}
              placeholder={t("hookConfig.matcherPlaceholder")}
              aria-label={t("hookConfig.matcher")}
              readOnly={pending}
              className="border-muted-foreground/75 bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] min-w-0 grow basis-36 rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            />
            <input
              ref={commandRef}
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder={t("hookConfig.commandPlaceholder")}
              aria-label={t("hookConfig.command")}
              readOnly={pending}
              className="border-muted-foreground/75 bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] min-w-0 grow-[6] basis-52 rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            />
            <button
              type="submit"
              disabled={!command.trim()}
              aria-disabled={pending || undefined}
              className="bg-foreground text-label text-background hover:bg-foreground/90 focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-[var(--loopscale-control-h,2.25rem)] items-center gap-1 rounded-md px-[var(--loopscale-control-px,0.75rem)] font-sans focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50 aria-disabled:opacity-60"
            >
              <Plus className="size-3.5 shrink-0" aria-hidden="true" /> {t("hookConfig.add")}
            </button>
            {error ? (
              <p role="alert" className="text-body-sm text-destructive basis-full">
                {t("hookConfig.addFailed", { reason: error })}
              </p>
            ) : null}
          </form>
        ) : null}

        <ul className="divide-border divide-y">
          {hooks.map((hook) => (
            <HookRow
              key={hook.id}
              hook={hook}
              {...(onToggle ? { onToggle } : {})}
              {...(onRemove ? { onRemove } : {})}
            />
          ))}
          {hooks.length === 0 ? (
            <li className="text-body-sm text-muted-foreground px-4 py-8 text-center font-sans">
              {t("hookConfig.empty")}
            </li>
          ) : null}
        </ul>
      </section>
    );
  },
);
HookConfig.displayName = "HookConfig";

export { HOOK_EVENTS, HookConfig };
