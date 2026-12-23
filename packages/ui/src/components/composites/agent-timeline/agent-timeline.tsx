"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { AgentEvent as AgentEventModel } from "../../../types/agent.js";
import { AgentEvent } from "../../primitives/agent-event/index.js";

interface AgentTimelineProps extends HTMLAttributes<HTMLOListElement> {
  events: AgentEventModel[];
  /**
   * If true, events with `detail` are collapsible.
   */
  collapsible?: boolean;
  /**
   * Renders a vertical line connecting events. Default true.
   */
  showLine?: boolean;
  /** Shown when there are no events. Default "No activity yet."; `null` shows nothing. */
  emptyLabel?: ReactNode;
}

/**
 * AgentTimeline — vertical list of agent events.
 *
 * Visual: optional thin border-left running through the column, with each
 * AgentEvent slightly indented from the line. Events animate in via fade-in-up
 * when first mounted.
 */
const AgentTimeline = forwardRef<HTMLOListElement, AgentTimelineProps>(
  ({ className, events, collapsible = true, showLine = true, emptyLabel, ...props }, ref) => {
    const t = useLabels();
    const empty = emptyLabel === undefined ? t("agentStream.empty") : emptyLabel;
    return (
      <ol
        data-slot="agent-timeline"
        ref={ref}
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] gap-1 [overflow-wrap:anywhere]",
          showLine &&
            events.length > 0 &&
            "before:bg-border/60 relative pl-4 before:absolute before:top-1 before:bottom-1 before:left-[11px] before:w-px",
          className,
        )}
        {...props}
      >
        {events.length === 0 && empty !== null ? (
          <li className="text-body-sm text-muted-foreground py-8 text-center">{empty}</li>
        ) : null}
        {events.map((event) => (
          <li key={event.id} className="animate-fade-in-up">
            <AgentEvent event={event} collapsible={collapsible} />
          </li>
        ))}
      </ol>
    );
  },
);
AgentTimeline.displayName = "AgentTimeline";

export { AgentTimeline };
