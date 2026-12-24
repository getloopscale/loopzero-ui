"use client";

import { ArrowRight } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { StillFace } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export interface HandoffParty {
  /** Display name, e.g. "planner". */
  name: string;
  /** Optional avatar initials (max 2 chars). */
  initials?: string;
  /** Identity tone matching AgentProfile. */
  tone?: "primary" | "accent" | "success" | "warning" | "info" | "muted";
  /** A bot's face, drawn in place of the initials. */
  face?: BotFaceLook;
}

interface AgentHandoffProps extends HTMLAttributes<HTMLElement> {
  from: HandoffParty;
  to: HandoffParty;
  /** What is being handed off — short reason / payload preview. */
  reason: ReactNode;
  /** Optional metadata footer (e.g. timestamp, token budget). */
  footer?: ReactNode;
}

const TONE_CLASS: Record<NonNullable<HandoffParty["tone"]>, string> = {
  primary: "bg-primary text-primary-foreground",
  accent: "bg-accent text-accent-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  info: "bg-info text-info-foreground",
  muted: "bg-muted text-foreground",
};

function Avatar({ party }: { party: HandoffParty }) {
  const inits = party.initials ?? party.name.slice(0, 2).toUpperCase();
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-2">
      {party.face ? (
        <StillFace look={party.face} size={28} className="shrink-0" />
      ) : (
        <span
          className={cn(
            "text-label grid size-7 shrink-0 place-items-center rounded-full font-mono font-semibold",
            TONE_CLASS[party.tone ?? "primary"],
          )}
          aria-hidden="true"
        >
          {inits}
        </span>
      )}
      <span className="text-code-sm text-foreground min-w-0 font-mono font-medium">
        {party.name}
      </span>
    </span>
  );
}

/**
 * AgentHandoff — visual marker of one agent delegating to another. Pairs
 * with AgentProfile for the identity tones; place it in the timeline so the
 * user sees the baton being passed.
 */
const AgentHandoff = forwardRef<HTMLElement, AgentHandoffProps>(
  ({ className, from, to, reason, footer, ...props }, ref) => {
    const t = useLabels();
    return (
      <article
        data-slot="agent-handoff"
        ref={ref}
        className={cn(
          "border-primary/30 bg-primary/5 grid grid-cols-[minmax(0,1fr)] gap-2 rounded-lg border border-dashed px-4 py-3 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex flex-wrap items-center gap-2">
          <Avatar party={from} />
          <ArrowRight className="text-primary size-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">{t("agentHandoff.to")}</span>
          <Avatar party={to} />
          <span className="text-label-caps text-muted-foreground ml-auto font-mono tracking-wider uppercase">
            {t("agentHandoff.label")}
          </span>
        </header>
        <p className="text-body-sm text-foreground">{reason}</p>
        {footer ? <p className="text-label text-muted-foreground font-mono">{footer}</p> : null}
      </article>
    );
  },
);
AgentHandoff.displayName = "AgentHandoff";

export { AgentHandoff };
