"use client";

import { Bot, CircleX, ShieldAlert, TriangleAlert, User } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";

export type AuditActorKind = "user" | "agent" | "system";

export type AuditSeverity = "info" | "warning" | "error";

export interface AuditEntry {
  id: string;
  /** Who triggered the action. */
  actor: { kind: AuditActorKind; name: string };
  /** Verb / action label, e.g. "wrote file", "ran command". */
  action: string;
  /** Target of the action (file path, command, etc). */
  target?: ReactNode;
  /** ISO timestamp / friendly label. */
  timestamp: string;
  severity?: AuditSeverity;
  /** Optional detail block (multi-line). */
  detail?: ReactNode;
}

interface AuditLogEntryProps extends HTMLAttributes<HTMLElement> {
  entry: AuditEntry;
}

const ACTOR_ICON: Record<AuditActorKind, IconComponent> = {
  user: User,
  agent: Bot,
  system: ShieldAlert,
};

const SEVERITY_CLASS: Record<AuditSeverity, string> = {
  info: "text-muted-foreground",
  warning: "text-warning",
  error: "text-destructive",
};

/**
 * AuditLogEntry — one row in the agent audit log. Tells the user exactly
 * who did what and when. Severity colors the action and
 * puts an icon before it.
 */
const AuditLogEntry = forwardRef<HTMLElement, AuditLogEntryProps>(
  ({ className, entry, ...props }, ref) => {
    const t = useLabels();
    const Icon = ACTOR_ICON[entry.actor.kind];
    const sev = entry.severity ?? "info";
    const SeverityIcon = sev === "error" ? CircleX : TriangleAlert;
    return (
      <article
        data-slot="audit-log-entry"
        ref={ref}
        className={cn(
          "border-border/30 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 border-b px-3 py-2 [overflow-wrap:anywhere]",
          "last:border-b-0",
          className,
        )}
        {...props}
      >
        <span
          className={cn(
            "bg-muted text-muted-foreground mt-0.5 grid size-7 place-items-center rounded-md",
            sev === "warning" && "text-warning",
            sev === "error" && "text-destructive",
          )}
          aria-hidden="true"
        >
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-body-sm flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-code-sm text-foreground min-w-0 font-mono font-medium">
              {entry.actor.name}
            </span>
            <span className={cn("text-code-sm min-w-0 font-mono", SEVERITY_CLASS[sev])}>
              {sev === "info" ? null : (
                <span
                  role="img"
                  aria-label={t(sev === "error" ? "auditLogEntry.error" : "auditLogEntry.warning")}
                  className="mr-1 inline-flex align-[-0.125em]"
                >
                  <SeverityIcon className="size-3.5" aria-hidden="true" />
                </span>
              )}
              {entry.action}
            </span>
            {entry.target ? (
              <span className="text-code-sm text-foreground/80 min-w-0 font-mono">
                {entry.target}
              </span>
            ) : null}
          </p>
          {entry.detail ? (
            <div className="bg-muted/40 text-code-sm text-muted-foreground mt-1 rounded-md px-2.5 py-1.5 font-mono">
              {entry.detail}
            </div>
          ) : null}
        </div>
        <span className="text-label text-muted-foreground max-w-28 text-right font-mono tabular-nums">
          {entry.timestamp}
        </span>
      </article>
    );
  },
);
AuditLogEntry.displayName = "AuditLogEntry";

export { AuditLogEntry };
