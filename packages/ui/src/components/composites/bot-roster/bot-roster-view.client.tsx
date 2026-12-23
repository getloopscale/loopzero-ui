"use client";

import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Alert } from "../../primitives/alert/index.js";
import { Button } from "../../primitives/button/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";
import { Skeleton } from "../../primitives/skeleton/index.js";
import type { BotRosterLabels, BotRosterProps } from "./bot-roster.js";
import type { BotRosterLayout } from "./bot-roster-item.js";
import { BotRosterItemView } from "./bot-roster-item-view.client.js";

export interface BotRosterViewProps extends Omit<BotRosterProps, "labels"> {
  labels?: Partial<Omit<BotRosterLabels, "unread">>;
  /** The unread count of each bot in the words of the app. */
  unreadLabels?: string[];
}

const LAYOUT: Record<BotRosterLayout, string> = {
  list: "grid gap-0.5",
  grid: "grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2",
  compact: "flex flex-wrap gap-1",
};

export const BotRosterView = forwardRef<HTMLDivElement, BotRosterViewProps>(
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
      unreadLabels,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const text = {
      list: t("botRoster.list"),
      loading: t("bot.loading"),
      error: t("bot.loadError"),
      retry: t("bot.retry"),
      emptyTitle: t("botRoster.emptyTitle"),
      emptyDescription: t("botRoster.emptyDescription"),
      ...labels,
    };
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
          {bots.map((bot, index) => (
            <li key={bot.handle} className="min-w-0">
              <BotRosterItemView
                bot={bot}
                active={bot.handle === activeHandle}
                layout={layout}
                labels={labels}
                unreadLabel={unreadLabels?.[index]}
                onClick={() => onSelect?.(bot.handle)}
              />
            </li>
          ))}
        </ul>
      );
    }
    return (
      <div
        data-slot="bot-roster"
        ref={ref}
        className={cn("min-w-0 [overflow-wrap:anywhere]", className)}
        {...props}
      >
        {content}
      </div>
    );
  },
);
BotRosterView.displayName = "BotRosterView";
