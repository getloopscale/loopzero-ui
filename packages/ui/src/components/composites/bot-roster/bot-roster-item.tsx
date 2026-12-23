import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { type BotFaceLook, type BotFaceMood, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { BotFace } from "../../primitives/bot-face/index.js";

export interface BotSummary {
  /** What comes after the @. Unique in the team. */
  handle: string;
  name: string;
  /** One line saying what the bot is for, shown until there is a last message. */
  role?: string;
  /** Without it, the bot gets a stable face from its handle. */
  face?: BotFaceLook;
  /** What the bot is doing now. */
  mood?: BotFaceMood;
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
}

const DEFAULT_LABELS: BotRosterItemLabels = {
  off: "Off",
  unread: (count) => `${count} unread`,
};

export interface BotRosterItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  bot: BotSummary;
  /** The bot whose conversation is open. */
  active?: boolean;
  labels?: Partial<BotRosterItemLabels>;
}

/** BotRosterItem: one bot of the team, with its face, last message and unread count. */
const BotRosterItem = forwardRef<HTMLButtonElement, BotRosterItemProps>(
  ({ className, bot, active = false, labels, ...props }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const enabled = bot.enabled !== false;
    const mood = enabled ? (bot.mood ?? "idle") : "asleep";
    const unread = bot.unread ?? 0;
    const line = bot.lastMessage ?? bot.role;
    return (
      <button
        data-slot="bot-roster-item"
        ref={ref}
        type="button"
        aria-current={active ? "true" : undefined}
        className={cn(
          "flex w-full min-w-0 items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          active ? "bg-muted" : "hover:bg-muted",
          className,
        )}
        {...props}
      >
        <BotFace
          look={bot.face ?? botFaceFor(bot.handle)}
          mood={mood}
          // In a list, motion points at the bots that are working or waiting. One at rest keeps still.
          still={mood === "idle" || mood === "asleep"}
          seed={bot.handle}
          size={40}
        />
        <span className="grid min-w-0 flex-1">
          <span className="flex min-w-0 items-baseline gap-2">
            <span
              className={cn(
                "truncate text-body-md",
                unread > 0 ? "font-semibold" : "font-medium",
                !enabled && "text-muted-foreground",
              )}
            >
              {bot.name}
            </span>
            {bot.lastMessageAt || !enabled ? (
              <span className="ml-auto shrink-0 text-muted-foreground text-xs">
                {enabled ? bot.lastMessageAt : text.off}
              </span>
            ) : null}
          </span>
          {line || unread > 0 ? (
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={cn(
                  "truncate text-body-sm",
                  unread > 0 ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {line}
              </span>
              {unread > 0 ? (
                <span className="ml-auto grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 font-medium text-primary-foreground text-xs">
                  <span aria-hidden="true">{unread > 99 ? "99+" : unread}</span>
                  <span className="sr-only">{text.unread(unread)}</span>
                </span>
              ) : null}
            </span>
          ) : null}
        </span>
      </button>
    );
  },
);
BotRosterItem.displayName = "BotRosterItem";

export { BotRosterItem };
