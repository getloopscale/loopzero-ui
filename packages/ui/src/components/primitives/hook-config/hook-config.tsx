"use client";

import { Plus, Trash2, Zap } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useState } from "react";
import { cn } from "../../../lib/cn.js";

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
  onAdd?: (hook: Omit<HookEntry, "id">) => void;
  onRemove?: (id: string) => void;
  onToggle?: (id: string, enabled: boolean) => void;
  /** Heading of the panel. @default "Hooks" */
  title?: ReactNode;
}

/**
 * HookConfig — editor for lifecycle hooks (PreToolUse, PostToolUse, Stop…).
 *
 * Mirrors Claude Code's settings.json hooks but visual. Each row is an
 * { event × matcher × command } triple with on/off toggle.
 */
const HookConfig = forwardRef<HTMLDivElement, HookConfigProps>(
  ({ className, hooks, onAdd, onRemove, onToggle, title = "Hooks", ...props }, ref) => {
    const [event, setEvent] = useState<HookEvent>("PreToolUse");
    const [matcher, setMatcher] = useState("*");
    const [command, setCommand] = useState("");

    const submit = () => {
      if (!command.trim()) return;
      onAdd?.({ event, matcher: matcher.trim() || "*", command: command.trim() });
      setCommand("");
    };

    return (
      <section
        data-slot="hook-config"
        ref={ref}
        className={cn("border-border bg-card rounded-xl border", className)}
        {...props}
      >
        <header className="border-border/40 flex items-baseline justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <Zap className="text-primary size-4" aria-hidden="true" />
            <h3 className="font-display text-title-md tracking-tight">{title}</h3>
          </div>
          <span className="text-label text-muted-foreground font-mono">
            {hooks.length} {hooks.length === 1 ? "hook" : "hooks"}
          </span>
        </header>

        {onAdd ? (
          <form
            className="border-border/40 grid grid-cols-[140px_140px_1fr_auto] items-center gap-2 border-b p-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <select
              value={event}
              onChange={(e) => setEvent(e.target.value as HookEvent)}
              aria-label="Event"
              className="border-input bg-card text-code-sm h-[var(--loopscale-control-h,2.25rem)] rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono"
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
              placeholder="matcher (Bash, Write, *)"
              aria-label="Matcher"
              className="border-input bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            />
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder='command (e.g. "./scripts/audit.sh")'
              aria-label="Command"
              className="border-input bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            />
            <button
              type="submit"
              className="bg-primary text-label text-primary-foreground hover:shadow-glow focus-visible:ring-ring inline-flex h-[var(--loopscale-control-h,2.25rem)] items-center gap-1 rounded-md px-[var(--loopscale-control-px,0.75rem)] font-sans focus-visible:ring-2 focus-visible:outline-none"
            >
              <Plus className="size-3.5" /> Add
            </button>
          </form>
        ) : null}

        <ul className="divide-border/30 divide-y">
          {hooks.map((hook) => {
            const enabled = hook.enabled ?? true;
            return (
              <li
                key={hook.id}
                className={cn(
                  "grid grid-cols-[140px_140px_1fr_auto_auto] items-center gap-3 px-4 py-2.5",
                  !enabled && "opacity-50",
                )}
              >
                <span className="text-code-sm text-primary font-mono">{hook.event}</span>
                <span className="text-code-sm text-muted-foreground font-mono">{hook.matcher}</span>
                <span className="text-code-sm text-foreground truncate font-mono">
                  {hook.command}
                </span>
                {onToggle ? (
                  <button
                    type="button"
                    onClick={() => onToggle(hook.id, !enabled)}
                    aria-pressed={enabled}
                    className={cn(
                      "text-label rounded-full border px-2.5 py-0.5 font-mono uppercase",
                      enabled
                        ? "border-success/40 bg-success/15 text-success"
                        : "border-border/40 bg-muted text-muted-foreground",
                    )}
                  >
                    {enabled ? "On" : "Off"}
                  </button>
                ) : (
                  <span />
                )}
                {onRemove ? (
                  <button
                    type="button"
                    onClick={() => onRemove(hook.id)}
                    aria-label={`Remove hook ${hook.event} ${hook.matcher}`}
                    className="text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:ring-ring rounded-md p-1.5 focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                ) : (
                  <span />
                )}
              </li>
            );
          })}
          {hooks.length === 0 ? (
            <li className="text-body-sm text-muted-foreground px-4 py-8 text-center font-sans">
              No hooks configured.
            </li>
          ) : null}
        </ul>
      </section>
    );
  },
);
HookConfig.displayName = "HookConfig";

export { HOOK_EVENTS, HookConfig };
