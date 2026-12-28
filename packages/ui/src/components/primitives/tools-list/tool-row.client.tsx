"use client";

import { Check, Lock, ShieldQuestion } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import type { ToolEnablement, ToolEntry } from "./tools-list.js";

const ENABLEMENT_LABEL = {
  enabled: "toolsList.enabled",
  ask: "toolsList.ask",
  denied: "toolsList.denied",
} as const satisfies Record<ToolEnablement, MessageKey>;

const ENABLEMENT_ICON: Record<ToolEnablement, IconComponent> = {
  enabled: Check,
  ask: ShieldQuestion,
  denied: Lock,
};

const ENABLEMENT_CLASS: Record<ToolEnablement, string> = {
  enabled: "text-success border-success/40",
  ask: "text-warning border-warning/40",
  denied: "text-destructive border-destructive/40",
};

const cycle = (cur: ToolEnablement): ToolEnablement =>
  cur === "enabled" ? "ask" : cur === "ask" ? "denied" : "enabled";

/** The icon arrives drawn: a server component cannot hand a component to a client one. */
export interface ToolRowProps {
  tool: Omit<ToolEntry, "icon">;
  icon: ReactNode;
  onEnablementChange?: (id: string, next: ToolEnablement) => void | Promise<void>;
}

export function ToolRow({ tool, icon, onEnablementChange }: ToolRowProps) {
  const t = useLabels();
  const { pending, error, run } = useAsyncAction();
  const state = tool.enablement ?? "enabled";
  const StateIcon = ENABLEMENT_ICON[state];
  const label = t(ENABLEMENT_LABEL[state]);
  const chip = cn(
    "bg-card text-label-caps ml-auto inline-flex min-h-6 max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono tracking-normal",
    ENABLEMENT_CLASS[state],
  );
  const chipContent = (
    <>
      <StateIcon className="size-3 shrink-0" aria-hidden="true" />
      {label}
    </>
  );
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 px-4 py-3">
      <span className="bg-muted text-muted-foreground mt-0.5 grid size-8 place-items-center rounded-md">
        {icon}
      </span>
      <div className="min-w-0">
        {/*
          The enablement chip lives in this wrapping row rather than in a third grid
          column. As its own `auto` column it never yielded width: in a 300px panel it
          held 104px while the tool name and description shared 63px, so the name
          overlapped the chip and the description wrapped a word per line. Here it takes
          the line when there is room and drops to the next one when there is not, and
          the description always spans the full content column.
        */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-body-sm text-foreground min-w-0 font-mono font-medium break-all">
            {tool.name}
          </span>
          {tool.source ? (
            <span className="text-label text-muted-foreground min-w-0 font-mono tracking-wider uppercase">
              {tool.source}
            </span>
          ) : null}
          {tool.badge ? (
            <span className="border-border text-muted-foreground text-label-caps inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono tracking-normal">
              {tool.badge}
            </span>
          ) : null}
          {onEnablementChange ? (
            <button
              type="button"
              onClick={() => run(() => onEnablementChange(tool.id, cycle(state)))}
              aria-label={t("toolsList.cycle", { state: label, name: tool.name })}
              aria-disabled={pending || undefined}
              className={cn(
                chip,
                "focus-visible:ring-ring transition-colors hover:border-current focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60",
              )}
            >
              {chipContent}
            </button>
          ) : (
            <span className={chip}>{chipContent}</span>
          )}
        </div>
        {tool.description ? (
          <p className="text-body-sm text-muted-foreground mt-0.5">{tool.description}</p>
        ) : null}
        {error ? (
          <p role="alert" className="text-body-sm text-destructive mt-0.5">
            {t("cardAction.failed", { reason: error })}
          </p>
        ) : null}
      </div>
    </li>
  );
}
