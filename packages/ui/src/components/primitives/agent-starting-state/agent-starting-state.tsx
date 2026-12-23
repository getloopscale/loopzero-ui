"use client";

import { Loader2 } from "lucide-react";
import type { OutputHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";

interface AgentStartingStateProps extends OutputHTMLAttributes<HTMLOutputElement> {
  /** Title shown next to the spinner. Default "Starting up…". */
  label?: ReactNode;
  /** Optional secondary copy explaining the bootstrap step. */
  hint?: ReactNode;
}

/**
 * AgentStartingState — full-width skeleton shown while the agent boots.
 *
 * Visual: brand-color spinner + label, optional hint below. Wrapped in a soft card.
 * Uses semantic `<output aria-live="polite">` so screen readers announce the state.
 */
const AgentStartingState = forwardRef<HTMLOutputElement, AgentStartingStateProps>(
  ({ className, label, hint, ...props }, ref) => {
    const t = useLabels();
    // T4.1 (MF-4): omit aria-live when nested inside a container live region.
    const inLiveRegion = useInLiveRegion();
    return (
      <output
        data-slot="agent-starting-state"
        ref={ref}
        aria-live={inLiveRegion ? undefined : "polite"}
        className={cn(
          "border-primary/30 bg-primary/5 flex items-center gap-3 rounded-xl border border-dashed px-4 py-3 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <Loader2 className="text-primary size-4 shrink-0 animate-spin" aria-hidden="true" />
        <span className="grid min-w-0">
          <span className="text-body-sm text-foreground font-medium">
            {label === undefined ? t("agentStartingState.label") : label}
          </span>
          {hint ? <span className="text-body-sm text-muted-foreground">{hint}</span> : null}
        </span>
      </output>
    );
  },
);
AgentStartingState.displayName = "AgentStartingState";

export { AgentStartingState };
