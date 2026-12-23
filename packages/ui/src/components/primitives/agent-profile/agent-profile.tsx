"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { StillFace } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export interface AgentProfileDescriptor {
  id: string;
  /** Display name, e.g. "Coder", "Planner", "Reviewer". */
  name: string;
  /** Avatar initials (2 chars max). Falls back to first 2 letters of name. */
  initials?: string;
  /** Optional short description for tooltips and the dropdown. */
  description?: ReactNode;
  /**
   * Identity tone — colors the avatar so users tell agents apart at a glance.
   */
  tone?: "primary" | "accent" | "success" | "warning" | "info" | "muted";
  /** A bot's face, drawn in place of the initials. */
  face?: BotFaceLook;
  /** Optional badge text (e.g. "experimental"). */
  badge?: ReactNode;
}

const TONE_CLASS: Record<NonNullable<AgentProfileDescriptor["tone"]>, string> = {
  primary: "bg-primary text-primary-foreground",
  // The dark theme gives accent the same lime as primary, so accent is an outlined avatar: a lime
  // ring around foreground initials reads apart from the filled primary one in both modes.
  accent: "bg-background text-foreground ring-2 ring-inset ring-accent",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  info: "bg-info text-info-foreground",
  muted: "bg-muted text-foreground",
};

interface AgentProfileProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  agents: AgentProfileDescriptor[];
  activeId: string;
  onChange?: (id: string) => void;
}

/**
 * AgentProfile — switcher between multiple agent profiles (coder, planner,
 * reviewer, etc.). Each profile gets its own tone so the user can spot at a
 * glance which "persona" is currently driving the session.
 */
const AgentProfile = forwardRef<HTMLButtonElement, AgentProfileProps>(
  ({ className, agents, activeId, onChange, ...props }, ref) => {
    const t = useLabels();
    const active = agents.find((a) => a.id === activeId) ?? agents[0];
    if (!active) return null;
    const initials = active.initials ?? active.name.slice(0, 2).toUpperCase();
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="agent-profile"
            ref={ref}
            type="button"
            className={cn(
              "border-border/60 bg-card inline-flex h-[var(--loopscale-control-h,2.25rem)] max-w-full min-w-0 items-center gap-2 rounded-full border pr-3 pl-1",
              "hover:bg-muted transition-colors",
              "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
              className,
            )}
            {...props}
          >
            {active.face ? (
              <StillFace look={active.face} size={28} className="shrink-0" />
            ) : (
              <span
                className={cn(
                  "text-label grid size-7 shrink-0 place-items-center rounded-full font-mono font-bold",
                  TONE_CLASS[active.tone ?? "primary"],
                )}
                aria-hidden="true"
              >
                {initials}
              </span>
            )}
            <span
              title={active.name}
              className="text-body-sm text-foreground min-w-0 truncate font-sans font-medium"
            >
              {active.name}
            </span>
            <ChevronDown className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={6}
            className={cn(
              "bg-popover text-popover-foreground z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] w-max max-w-[min(24rem,calc(100vw-1rem))] min-w-[18rem] overflow-y-auto rounded-lg border p-1 shadow-md",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            <DropdownMenu.Label className="text-label-caps text-muted-foreground px-2 py-1.5 font-mono tracking-wider uppercase">
              {t("agentProfile.switch")}
            </DropdownMenu.Label>
            {agents.map((agent) => {
              const inits = agent.initials ?? agent.name.slice(0, 2).toUpperCase();
              const isActive = agent.id === activeId;
              return (
                <DropdownMenu.Item
                  key={agent.id}
                  onSelect={() => onChange?.(agent.id)}
                  aria-current={isActive || undefined}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-md px-2 py-2",
                    "focus:bg-muted data-[highlighted]:bg-muted focus:outline-none",
                  )}
                >
                  {agent.face ? (
                    <StillFace look={agent.face} size={32} className="mt-0.5 shrink-0" />
                  ) : (
                    <span
                      className={cn(
                        "text-label mt-0.5 grid size-8 shrink-0 place-items-center rounded-full font-mono font-bold",
                        TONE_CLASS[agent.tone ?? "muted"],
                      )}
                      aria-hidden="true"
                    >
                      {inits}
                    </span>
                  )}
                  <div className="grid min-w-0 flex-1 gap-0.5 [overflow-wrap:anywhere]">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-body-sm min-w-0 font-medium">{agent.name}</span>
                      {agent.badge ? (
                        <span className="bg-accent text-accent-foreground text-label inline-flex items-center gap-1 rounded-full px-1.5 py-0 font-mono uppercase">
                          <Sparkles className="size-2.5" aria-hidden="true" />
                          {agent.badge}
                        </span>
                      ) : null}
                    </span>
                    {agent.description ? (
                      <span className="text-body-sm text-muted-foreground">
                        {agent.description}
                      </span>
                    ) : null}
                  </div>
                  {isActive ? (
                    <Check className="text-primary mt-1 size-4 shrink-0" aria-hidden="true" />
                  ) : null}
                </DropdownMenu.Item>
              );
            })}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );
  },
);
AgentProfile.displayName = "AgentProfile";

export { AgentProfile };
