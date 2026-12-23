import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import { Alert } from "../../primitives/alert/index.js";
import { Button } from "../../primitives/button/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";
import { Skeleton } from "../../primitives/skeleton/index.js";
import {
  BotRosterItem,
  type BotRosterItemLabels,
  type BotRosterLayout,
  type BotSummary,
} from "./bot-roster-item.js";

export interface BotRosterLabels extends BotRosterItemLabels {
  /** Accessible name of the list. */
  list: string;
  loading: string;
  error: string;
  retry: string;
  emptyTitle: string;
  emptyDescription: string;
}

const DEFAULT_LABELS = {
  list: "Bots",
  loading: "Loading bots",
  error: "The bots did not load",
  retry: "Try again",
  emptyTitle: "No bots yet",
  emptyDescription: "A bot you create shows up here.",
};

export interface BotRosterProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  bots: BotSummary[];
  /** Handle of the bot whose conversation is open. */
  activeHandle?: string;
  onSelect?: (handle: string) => void;
  /**
   * `list` (default) has a row per bot, `grid` a card per bot, for a page of its own, and `compact`
   * the faces alone, for a narrow rail.
   */
  layout?: BotRosterLayout;
  loading?: boolean;
  /** Why the list did not load. Shown in place of the list. */
  error?: string;
  onRetry?: () => void;
  /** What an empty team offers, such as a button that creates the first bot. */
  emptyAction?: ReactNode;
  labels?: Partial<BotRosterLabels>;
}

const LAYOUT: Record<BotRosterLayout, string> = {
  list: "grid gap-0.5",
  grid: "grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2",
  compact: "flex flex-wrap gap-1",
};

/** BotRoster: the team as a list, a grid or a rail of faces, with its loading, error and empty states. */
const BotRoster = forwardRef<HTMLDivElement, BotRosterProps>(
  (
    {
      className,
      bots,
      activeHandle,
      onSelect,
      layout = "list",
      loading = false,
      error,
      onRetry,
      emptyAction,
      labels,
      ...props
    },
    ref,
  ) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    let content: ReactNode;
    if (error) {
      content = (
        <Alert
          intent="destructive"
          title={text.error}
          description={error}
          action={
            onRetry ? (
              <Button size="sm" variant="secondary" onClick={onRetry}>
                {text.retry}
              </Button>
            ) : undefined
          }
          className="m-2 w-auto"
        />
      );
    } else if (loading) {
      content = (
        // biome-ignore lint/a11y/useSemanticElements: a live region; <output> is meant for the result of a form control
        <div role="status" className={LAYOUT[layout]}>
          <span className="sr-only">{text.loading}</span>
          {["a", "b", "c"].map((row) => (
            <div
              key={row}
              className={cn(
                "flex items-center",
                layout === "compact" ? "size-12 justify-center" : "gap-3 px-3 py-2",
                layout === "grid" && "flex-col py-4",
              )}
              aria-hidden="true"
            >
              <Skeleton
                className={cn(
                  "shrink-0 rounded-full",
                  layout === "grid" ? "size-[72px]" : "size-10",
                )}
              />
              {layout === "compact" ? null : (
                <div
                  className={cn(
                    "grid gap-2",
                    layout === "grid" ? "w-full justify-items-center" : "flex-1",
                  )}
                >
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              )}
            </div>
          ))}
        </div>
      );
    } else if (bots.length === 0) {
      content = (
        <EmptyState
          title={text.emptyTitle}
          description={text.emptyDescription}
          action={emptyAction}
          className="border-0 bg-transparent px-4 py-8"
        />
      );
    } else {
      content = (
        <ul aria-label={text.list} className={LAYOUT[layout]}>
          {bots.map((bot) => (
            <li key={bot.handle} className="min-w-0">
              <BotRosterItem
                bot={bot}
                active={bot.handle === activeHandle}
                layout={layout}
                labels={labels}
                onClick={() => onSelect?.(bot.handle)}
              />
            </li>
          ))}
        </ul>
      );
    }
    return (
      <div data-slot="bot-roster" ref={ref} className={cn("min-w-0", className)} {...props}>
        {content}
      </div>
    );
  },
);
BotRoster.displayName = "BotRoster";

export { BotRoster };
