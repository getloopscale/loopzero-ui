import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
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

function UnreadBadge({
  label,
  count,
  className,
}: {
  label: string;
  count: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "bg-primary text-primary-foreground grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-xs font-medium",
        className,
      )}
    >
      <span aria-hidden="true">{count > 99 ? "99+" : count}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** BotRosterItem: one bot of the team, with its face, last message and unread count. */
const BotRosterItem = forwardRef<HTMLButtonElement, BotRosterItemProps>(
  ({ className, bot, active = false, layout = "list", labels, ...props }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const enabled = bot.enabled !== false;
    const mood = enabled ? (bot.mood ?? "idle") : "asleep";
    const unread = bot.unread ?? 0;
    const line = bot.lastMessage ?? bot.role;
    const face = (
      <BotFace
        look={bot.face ?? botFaceFor(bot.handle)}
        mood={mood}
        // In a list, motion points at the bots that are working or waiting. One at rest keeps still.
        still={mood === "idle" || mood === "asleep"}
        seed={bot.handle}
        size={layout === "grid" ? 72 : 40}
      />
    );
    const root = {
      "data-slot": "bot-roster-item",
      "data-layout": layout,
      ref,
      type: "button",
      "aria-current": active ? "true" : undefined,
    } as const;
    const look = cn(
      "relative min-w-0 rounded-lg transition-colors",
      "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
      active ? "bg-muted" : "hover:bg-muted",
    );

    if (layout === "compact") {
      return (
        <button
          {...root}
          title={bot.name}
          className={cn(look, "grid size-12 place-items-center", className)}
          {...props}
        >
          {face}
          <span className="sr-only">
            {bot.name}
            {enabled ? null : `, ${text.off}`}
          </span>
          {unread > 0 ? (
            <UnreadBadge
              label={text.unread(unread)}
              count={unread}
              className="absolute top-0 right-0"
            />
          ) : null}
        </button>
      );
    }
    if (layout === "grid") {
      return (
        <button
          {...root}
          className={cn(
            look,
            "flex h-full w-full flex-col items-center gap-2 px-3 py-4 text-center",
            className,
          )}
          {...props}
        >
          {face}
          <span className="grid w-full min-w-0 gap-0.5">
            <span
              className={cn(
                "text-body-md truncate",
                unread > 0 ? "font-semibold" : "font-medium",
                !enabled && "text-muted-foreground",
              )}
            >
              {bot.name}
            </span>
            {enabled ? null : <span className="text-muted-foreground text-xs">{text.off}</span>}
            {line ? (
              <span className="text-body-sm text-muted-foreground line-clamp-2 break-words">
                {line}
              </span>
            ) : null}
          </span>
          {unread > 0 ? (
            <UnreadBadge
              label={text.unread(unread)}
              count={unread}
              className="absolute top-2 right-2"
            />
          ) : null}
        </button>
      );
    }
    return (
      <button
        {...root}
        className={cn(look, "flex w-full items-center gap-3 px-3 py-2 text-left", className)}
        {...props}
      >
        {face}
        <span className="grid min-w-0 flex-1">
          <span className="flex min-w-0 items-baseline gap-2">
            <span
              className={cn(
                "text-body-md truncate",
                unread > 0 ? "font-semibold" : "font-medium",
                !enabled && "text-muted-foreground",
              )}
            >
              {bot.name}
            </span>
            {bot.lastMessageAt || !enabled ? (
              <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                {enabled ? bot.lastMessageAt : text.off}
              </span>
            ) : null}
          </span>
          {line || unread > 0 ? (
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={cn(
                  "text-body-sm truncate",
                  unread > 0 ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {line}
              </span>
              {unread > 0 ? (
                <UnreadBadge label={text.unread(unread)} count={unread} className="ml-auto" />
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
