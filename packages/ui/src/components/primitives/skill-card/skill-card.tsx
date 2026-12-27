"use client";

import { BookOpen, Package, User, Users } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import type { Mode } from "../../../types/mode.js";

export type SkillSource = "builtin" | "project" | "user" | "plugin";
export type SkillState = "enabled" | "disabled";

const SOURCE_CONFIG: Record<SkillSource, { label: MessageKey; icon: IconComponent; tone: string }> =
  {
    builtin: { label: "skillCard.builtin", icon: Package, tone: "text-muted-foreground" },
    project: {
      label: "skillCard.project",
      icon: BookOpen,
      tone: "text-muted-foreground",
    },
    user: { label: "skillCard.user", icon: User, tone: "text-muted-foreground" },
    plugin: { label: "skillCard.plugin", icon: Users, tone: "text-muted-foreground" },
  };

export interface Skill {
  id: string;
  name: string;
  description?: ReactNode;
  /** Where the skill comes from. */
  source: SkillSource;
  /** Optional tools the skill is allowed to use (informational). */
  allowedTools?: string[];
  /** Optional trigger keywords / patterns for discovery. */
  triggers?: string[];
  state?: SkillState;
  /** Modes this skill is visible in. Omit / empty = global (all modes). */
  modes?: Mode[];
}

interface SkillCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "onToggle"> {
  skill: Skill;
  onToggle?: (id: string, next: SkillState) => void | Promise<void>;
}

/**
 * SkillCard — single skill entry showing what it does, where it came from,
 * and which tools it needs. Toggle to enable/disable for the current session.
 */
const SkillCard = forwardRef<HTMLDivElement, SkillCardProps>(
  ({ className, skill, onToggle, ...props }, ref) => {
    const t = useLabels();
    const nameId = useId();
    const { pending, error, run } = useAsyncAction();
    const config = SOURCE_CONFIG[skill.source];
    const Icon = config.icon;
    const state = skill.state ?? "enabled";
    const enabled = state === "enabled";
    return (
      <article
        data-slot="skill-card"
        ref={ref}
        className={cn(
          "border-border bg-card grid grid-cols-1 content-start gap-3 rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                "bg-muted grid size-8 shrink-0 place-items-center rounded-md",
                config.tone,
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="grid min-w-0">
              <h4
                id={nameId}
                className={cn(
                  "text-body-sm font-mono font-medium",
                  enabled ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {skill.name}
              </h4>
              <span className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
                {t(config.label)}
              </span>
            </div>
          </div>
          {onToggle ? (
            <button
              type="button"
              onClick={() => run(() => onToggle(skill.id, enabled ? "disabled" : "enabled"))}
              aria-pressed={enabled}
              aria-describedby={nameId}
              aria-disabled={pending || undefined}
              className={cn(
                "inline-flex min-h-6 shrink-0 items-center rounded-full border px-2.5 py-0.5",
                "text-label font-mono tracking-wider uppercase transition-colors",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60",
                enabled
                  ? "border-success/40 bg-card text-success hover:border-success"
                  : "border-border bg-muted text-muted-foreground hover:border-muted-foreground",
              )}
            >
              {t(enabled ? "skillCard.enabled" : "skillCard.disabled")}
            </button>
          ) : enabled ? null : (
            <span className="border-border bg-muted text-label text-muted-foreground inline-flex min-h-6 shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono tracking-wider uppercase">
              {t("skillCard.disabled")}
            </span>
          )}
        </header>
        {error ? (
          <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
            {t("cardAction.failed", { reason: error })}
          </p>
        ) : null}
        {skill.description ? (
          <p className="text-body-sm text-muted-foreground">{skill.description}</p>
        ) : null}
        {skill.allowedTools && skill.allowedTools.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-label text-muted-foreground font-mono tracking-wider uppercase">
              {t("skillCard.tools")}
            </span>
            {skill.allowedTools.map((tool) => (
              <span
                key={tool}
                className="bg-muted text-foreground text-label inline-flex items-center rounded-md px-2 py-0.5 font-mono"
              >
                {tool}
              </span>
            ))}
          </div>
        ) : null}
        {skill.triggers && skill.triggers.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-label text-muted-foreground font-mono tracking-wider uppercase">
              {t("skillCard.triggers")}
            </span>
            {skill.triggers.map((trigger) => (
              <span
                key={trigger}
                className="border-border text-label text-muted-foreground inline-flex items-center rounded-md border px-2 py-0.5 font-mono"
              >
                {trigger}
              </span>
            ))}
          </div>
        ) : null}
      </article>
    );
  },
);
SkillCard.displayName = "SkillCard";

export { SkillCard };
