"use client";

import { FolderOpen, Globe, Pencil, Trash2 } from "lucide-react";
import type { HTMLAttributes, MouseEvent } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import type { Rule, RuleScope, RuleState } from "../../../types/rule.js";

/**
 * RuleCard — single Rule row in the Rules list. Renders title, scope/state
 * badges, optional tag chips, a truncated body preview, and edit/toggle/delete
 * actions in the corner.
 */

const SCOPE_CONFIG: Record<RuleScope, { label: MessageKey; icon: IconComponent; class: string }> = {
  global: {
    label: "ruleCard.global",
    icon: Globe,
    class: "border-border bg-card text-muted-foreground",
  },
  project: {
    label: "ruleCard.project",
    icon: FolderOpen,
    class: "border-border bg-card text-muted-foreground",
  },
};

const ICON_BUTTON =
  "text-muted-foreground focus-visible:ring-ring grid size-6 place-items-center rounded-md focus-visible:ring-2 focus-visible:outline-none";

interface RuleCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "onSelect" | "onToggle"> {
  rule: Rule;
  /** Opens the rule. The title becomes a button that covers the card. */
  onSelect?: (id: string) => void;
  /** Click on the edit pencil, which only shows with this or `onSelect`, its fallback. */
  onEdit?: (id: string) => void;
  /** Click on the trash icon. Renders the icon only when provided. A rejection shows its message. */
  onDelete?: (id: string) => void | Promise<void>;
  /** Toggle enabled/disabled. Renders a pill button labeled "Enabled" or "Disabled" only when provided. */
  onToggle?: (id: string, next: RuleState) => void | Promise<void>;
}

const RuleCard = forwardRef<HTMLElement, RuleCardProps>(
  ({ className, rule, onSelect, onEdit, onDelete, onToggle, ...props }, ref) => {
    const t = useLabels();
    const titleId = useId();
    const { pending, error, run } = useAsyncAction();
    const open = onEdit ?? onSelect;
    const enabled = rule.state === "enabled";
    const scope = SCOPE_CONFIG[rule.scope];
    const ScopeIcon = scope.icon;
    const act = (event: MouseEvent, action: () => unknown) => {
      event.stopPropagation();
      void run(action);
    };
    return (
      <article
        data-slot="rule-card"
        ref={ref}
        className={cn(
          "border-border bg-card relative grid grid-cols-1 content-start gap-3 rounded-xl border p-4 [overflow-wrap:anywhere]",
          "duration-base ease-out-soft transition-colors",
          onSelect &&
            "hover:border-border hover:bg-card/70 has-[[data-rule-open]:focus-visible]:ring-ring has-[[data-rule-open]:focus-visible]:ring-2",
          className,
        )}
        {...props}
      >
        <header className="flex flex-wrap items-start gap-2">
          <h4
            id={titleId}
            className={cn(
              "font-display text-title-md min-w-0 grow basis-48 tracking-tight",
              enabled ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {onSelect ? (
              // The button covers the whole card, so a click anywhere on it still opens the rule.
              <button
                type="button"
                data-rule-open=""
                onClick={() => onSelect(rule.id)}
                className="cursor-pointer text-left [overflow-wrap:anywhere] after:absolute after:inset-0 focus-visible:outline-none"
              >
                {rule.title}
              </button>
            ) : (
              rule.title
            )}
          </h4>
          <span
            className={cn(
              "text-label-caps inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 font-mono font-medium tracking-normal tracking-tight",
              scope.class,
            )}
          >
            <ScopeIcon className="size-3 shrink-0" aria-hidden="true" /> {t(scope.label)}
          </span>
        </header>
        <p className="text-body-sm text-muted-foreground line-clamp-2" title={rule.body}>
          {rule.body}
        </p>
        {error ? (
          <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
            {t("cardAction.failed", { reason: error })}
          </p>
        ) : null}
        <footer className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            {rule.tags?.map((tag) => (
              <span
                key={tag}
                className="bg-muted text-label-caps text-muted-foreground inline-flex min-h-4 items-center rounded-sm px-1.5 font-mono tracking-wider uppercase"
              >
                {tag}
              </span>
            ))}
            {rule.updatedAt ? (
              <span className="text-label text-muted-foreground tabular-nums">
                {rule.updatedAt}
              </span>
            ) : null}
          </div>
          {/* Above the button that covers the card. */}
          <div className="relative ml-auto flex items-center gap-1">
            {onToggle ? (
              <button
                type="button"
                onClick={(event) =>
                  act(event, () => onToggle(rule.id, enabled ? "disabled" : "enabled"))
                }
                aria-pressed={enabled}
                aria-describedby={titleId}
                aria-disabled={pending || undefined}
                className={cn(
                  "text-label-caps inline-flex min-h-6 items-center rounded-full border px-2.5 font-mono tracking-normal transition-colors",
                  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60",
                  enabled
                    ? "border-success/40 bg-card text-success hover:border-success"
                    : "border-border bg-muted text-muted-foreground hover:border-muted-foreground",
                )}
              >
                {t(enabled ? "ruleCard.enabled" : "ruleCard.disabled")}
              </button>
            ) : enabled ? null : (
              <span className="border-border bg-muted text-label-caps text-muted-foreground inline-flex min-h-6 items-center rounded-full border px-2.5 font-mono tracking-normal">
                {t("ruleCard.disabled")}
              </span>
            )}
            {open ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  open(rule.id);
                }}
                aria-label={t("ruleCard.edit")}
                aria-describedby={titleId}
                className={cn(ICON_BUTTON, "hover:bg-muted hover:text-foreground")}
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={(event) => act(event, () => onDelete(rule.id))}
                aria-label={t("ruleCard.delete")}
                aria-describedby={titleId}
                aria-disabled={pending || undefined}
                className={cn(
                  ICON_BUTTON,
                  "hover:bg-muted hover:text-destructive aria-disabled:opacity-60",
                )}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </footer>
      </article>
    );
  },
);
RuleCard.displayName = "RuleCard";

export { RuleCard };
