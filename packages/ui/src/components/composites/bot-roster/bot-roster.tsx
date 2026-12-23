import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import type { BotRosterItemLabels, BotRosterLayout, BotSummary } from "./bot-roster-item.js";
import { BotRosterView } from "./bot-roster-view.client.js";

export interface BotRosterLabels extends BotRosterItemLabels {
  /** Accessible name of the list. */
  list: string;
  loading: string;
  error: string;
  retry: string;
  emptyTitle: string;
  emptyDescription: string;
}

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

/** BotRoster: the team as a list, a grid or a rail of faces, with its loading, error and empty states. */
const BotRoster = forwardRef<HTMLDivElement, BotRosterProps>(
  ({ labels: { unread, ...labels } = {}, ...props }, ref) => (
    <BotRosterView
      ref={ref}
      labels={labels}
      unreadLabels={unread && props.bots.map((bot) => unread(bot.unread ?? 0))}
      {...props}
    />
  ),
);
BotRoster.displayName = "BotRoster";

export { BotRoster };
