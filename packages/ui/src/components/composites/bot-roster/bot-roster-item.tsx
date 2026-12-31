import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import type { BotFaceActivity } from "../../../lib/bot-face/activity.js";
import type { BotFaceLook, BotFaceMood } from "../../../lib/bot-face/drawing.js";
import { BotRosterItemView } from "./bot-roster-item-view.client.js";

export interface BotSummary {
  /** What comes after the @. Unique in the team. */
  handle: string;
  name: string;
  /** One line saying what the bot is for, shown until there is a last message. */
  role?: string;
  /** What the bot is in the team, in a word or two, such as "Research". Shown beside its name in a list. */
  jobTitle?: string;
  /** Without it, the bot gets a stable face from its handle. */
  face?: BotFaceLook;
  /** What the bot is doing now. */
  mood?: BotFaceMood;
  /** What the bot is busy with, acted out by its face. */
  activity?: BotFaceActivity;
  /** A bot that is turned off sleeps. Default true. */
  enabled?: boolean;
  lastMessage?: string;
  /** When the last message arrived, already formatted. */
  lastMessageAt?: ReactNode;
  unread?: number;
}

export interface BotRosterItemLabels {
  off: string;
  unread: (count: number) => string;
  /** What the face shows, in words for screen readers. A mood left out keeps its default. */
  moods?: Partial<Record<BotFaceMood, string>>;
}

/** `list` is a row, `grid` a card and `compact` the face alone, named for screen readers. */
export type BotRosterLayout = "list" | "grid" | "compact";

export interface BotRosterItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  bot: BotSummary;
  /** The bot whose conversation is open. */
  active?: boolean;
  layout?: BotRosterLayout;
  labels?: Partial<BotRosterItemLabels>;
}

/** BotRosterItem: one bot of the team, with its face, last message and unread count. */
const BotRosterItem = forwardRef<HTMLButtonElement, BotRosterItemProps>(
  ({ labels: { unread, ...labels } = {}, ...props }, ref) => (
    <BotRosterItemView
      ref={ref}
      labels={labels}
      unreadLabel={unread?.(props.bot.unread ?? 0)}
      {...props}
    />
  ),
);
BotRosterItem.displayName = "BotRosterItem";

export { BotRosterItem };
