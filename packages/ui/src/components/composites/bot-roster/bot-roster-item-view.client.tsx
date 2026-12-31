"use client";

import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import type { BotFaceActivity } from "../../../lib/bot-face/activity.js";
import { type BotFaceMood, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { BotFace } from "../../primitives/bot-face/index.js";

import type { BotRosterItemLabels, BotRosterLayout, BotSummary } from "./bot-roster-item.js";

/** In a list, motion points at the bots that are working or waiting. Every other one keeps still. */
const MOVES: ReadonlySet<BotFaceMood> = new Set(["listening", "thinking", "writing", "waiting"]);

/** A list says three things about a bot at work: it is working, it needs the person, or it ended. */
function moodOf(activity: BotFaceActivity): BotFaceMood {
  if (activity === "approval") return "waiting";
  return activity === "done" ? "happy" : "writing";
}

const MOOD_KEY: Partial<Record<BotFaceMood, MessageKey>> = {
  listening: "botRoster.working",
  thinking: "botRoster.working",
  writing: "botRoster.working",
  waiting: "botRoster.waiting",
  error: "botRoster.failed",
};

export interface BotRosterItemViewProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  bot: BotSummary;
  /** The bot whose conversation is open. */
  active?: boolean;
  layout?: BotRosterLayout;
  /** The words of the app, with the unread count already written: a function does not cross. */
  labels?: Partial<Omit<BotRosterItemLabels, "unread">>;
  unreadLabel?: string;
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

export const BotRosterItemView = forwardRef<HTMLButtonElement, BotRosterItemViewProps>(
  ({ className, bot, active = false, layout = "list", labels, unreadLabel, ...props }, ref) => {
    const t = useLabels();
    const enabled = bot.enabled !== false;
    const activity = bot.mood === "error" ? undefined : bot.activity;
    const mood = enabled ? ((activity && moodOf(activity)) ?? bot.mood ?? "idle") : "asleep";
    const unread = bot.unread ?? 0;
    const unreadText = unreadLabel ?? t("botRoster.unread", { count: unread });
    const off = enabled ? undefined : (labels?.off ?? t("botRoster.off"));
    const moodKey = MOOD_KEY[mood];
    const doing = enabled ? (labels?.moods?.[mood] ?? (moodKey && t(moodKey))) : undefined;
    const spokenMood = doing ? <span className="sr-only">, {doing}</span> : null;
    const line = bot.lastMessage ?? bot.role;
    const face = (
      <BotFace
        look={bot.face ?? botFaceFor(bot.handle)}
        mood={mood}
        activity={activity}
        still={!MOVES.has(mood)}
        followPointer="hover"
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
      "relative min-w-0 rounded-md transition-colors",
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
          <span className="sr-only">{[bot.name, off, doing].filter(Boolean).join(", ")}</span>
          {unread > 0 ? (
            <UnreadBadge label={unreadText} count={unread} className="absolute top-0 right-0" />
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
          <span className="grid w-full min-w-0 grid-cols-1 gap-0.5">
            <span
              title={bot.name}
              className={cn(
                "text-body-md truncate",
                unread > 0 ? "font-semibold" : "font-medium",
                !enabled && "text-muted-foreground",
              )}
            >
              {bot.name}
            </span>
            {spokenMood}
            {off ? <span className="text-muted-foreground text-xs">{off}</span> : null}
            {line ? (
              <span
                title={line}
                className="text-body-sm text-muted-foreground line-clamp-2 [overflow-wrap:anywhere]"
              >
                {line}
              </span>
            ) : null}
          </span>
          {unread > 0 ? (
            <UnreadBadge label={unreadText} count={unread} className="absolute top-2 right-2" />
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
        <span className="grid min-w-0 flex-1 grid-cols-1">
          <span className="flex min-w-0 items-baseline gap-2">
            <span
              title={bot.name}
              className={cn(
                "text-body-md truncate",
                unread > 0 ? "font-semibold" : "font-medium",
                !enabled && "text-muted-foreground",
              )}
            >
              {bot.name}
            </span>
            {bot.jobTitle ? (
              <span
                title={bot.jobTitle}
                className="border-border text-muted-foreground max-w-[45%] shrink-0 truncate rounded-sm border px-1.5 text-xs"
              >
                {bot.jobTitle}
              </span>
            ) : null}
            {spokenMood}
            {bot.lastMessageAt || !enabled ? (
              <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                {off ?? bot.lastMessageAt}
              </span>
            ) : null}
          </span>
          {line || unread > 0 ? (
            <span className="flex min-w-0 items-center gap-2">
              <span
                title={line}
                className={cn(
                  "text-body-sm truncate",
                  unread > 0 ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {line}
              </span>
              {unread > 0 ? (
                <UnreadBadge label={unreadText} count={unread} className="ml-auto" />
              ) : null}
            </span>
          ) : null}
        </span>
      </button>
    );
  },
);
BotRosterItemView.displayName = "BotRosterItemView";
