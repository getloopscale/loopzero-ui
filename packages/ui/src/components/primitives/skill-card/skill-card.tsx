import { BookOpen, Sparkles, User, Users } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { IconComponent } from "../../../lib/types.js";
import type { Mode } from "../../../types/mode.js";

export type SkillSource = "builtin" | "project" | "user" | "plugin";
export type SkillState = "enabled" | "disabled";

const SOURCE_CONFIG: Record<SkillSource, { label: string; icon: IconComponent; tone: string }> = {
  builtin: { label: "Built-in", icon: Sparkles, tone: "text-primary" },
  project: { label: "Project", icon: BookOpen, tone: "bg-accent text-accent-foreground" },
  user: { label: "User", icon: User, tone: "text-info" },
  plugin: { label: "Plugin", icon: Users, tone: "text-muted-foreground" },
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
  onToggle?: (id: string, next: SkillState) => void;
}

/**
 * SkillCard — single skill entry showing what it does, where it came from,
 * and which tools it needs. Toggle to enable/disable for the current session.
 */
const SkillCard = forwardRef<HTMLDivElement, SkillCardProps>(
  ({ className, skill, onToggle, ...props }, ref) => {
    const config = SOURCE_CONFIG[skill.source];
    const Icon = config.icon;
    const state = skill.state ?? "enabled";
    const enabled = state === "enabled";
    return (
      <article
        data-slot="skill-card"
        ref={ref}
        className={cn(
          "border-border bg-card grid gap-3 rounded-xl border p-4",
          !enabled && "opacity-60",
          className,
        )}
        {...props}
      >
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className={cn("bg-muted grid size-8 place-items-center rounded-md", config.tone)}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="grid">
              <h4 className="text-body-sm text-foreground font-mono font-medium">{skill.name}</h4>
              <span className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
                {config.label}
              </span>
            </div>
          </div>
          {onToggle ? (
            <button
              type="button"
              onClick={() => onToggle(skill.id, enabled ? "disabled" : "enabled")}
              aria-pressed={enabled}
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5",
                "text-label font-mono tracking-wider uppercase transition-colors",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                enabled
                  ? "border-success/40 bg-success/15 text-success"
                  : "border-border/40 bg-muted text-muted-foreground",
              )}
            >
              {enabled ? "Enabled" : "Disabled"}
            </button>
          ) : null}
        </header>
        {skill.description ? (
          <p className="text-body-sm text-muted-foreground">{skill.description}</p>
        ) : null}
        {skill.allowedTools && skill.allowedTools.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-label text-muted-foreground font-mono tracking-wider uppercase">
              tools:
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
              triggers:
            </span>
            {skill.triggers.map((trigger) => (
              <span
                key={trigger}
                className="bg-primary/10 text-label text-primary inline-flex items-center rounded-md px-2 py-0.5 font-mono"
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
