import { CalendarClock, CornerDownRight } from "lucide-react";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { type BotFaceLook, type BotFaceMood, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { BotFace } from "../../primitives/bot-face/index.js";
import {
  ChatMessage,
  type ChatMessageContentVariant,
  type ChatMessageProps,
} from "../chat-message/index.js";

/** What made the bot speak, when it was not the person in the conversation. */
export type BotMessageOrigin = { kind: "routine"; name?: string } | { kind: "bot"; name: string };

export interface BotMessageLabels {
  routine: (name?: string) => string;
  bot: (name: string) => string;
}

const DEFAULT_LABELS: BotMessageLabels = {
  routine: (name) => (name ? `Routine: ${name}` : "Routine"),
  bot: (name) => `Asked by ${name}`,
};

/** `bubble` puts the text on a quiet surface, for a conversation where several bots speak. */
export type BotMessageVariant = ChatMessageContentVariant | "bubble";

export interface BotMessageProps extends Omit<ChatMessageProps, "avatar" | "variant"> {
  /** Default `flat`. */
  variant?: BotMessageVariant;
  name: string;
  /** Without it, the bot gets a stable face from its name. */
  face?: BotFaceLook;
  /** Moves the face while this message is being written. Without it the face is still. */
  mood?: BotFaceMood;
  origin?: BotMessageOrigin;
  /** When it was sent, already formatted. */
  time?: ReactNode;
  labels?: Partial<BotMessageLabels>;
}

/** BotMessage: a `ChatMessage` signed by the bot that wrote it. */
const BotMessage = forwardRef<HTMLDivElement, BotMessageProps>(
  ({ className, name, face, mood, origin, time, labels, variant = "flat", ...message }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const OriginIcon = origin?.kind === "bot" ? CornerDownRight : CalendarClock;
    return (
      <div
        data-slot="bot-message"
        ref={ref}
        className={cn("flex w-full min-w-0 items-start gap-3", className)}
      >
        <BotFace look={face ?? botFaceFor(name)} mood={mood} still={!mood} seed={name} size={32} />
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="text-body-sm flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="font-medium break-words">{name}</span>
            {origin ? (
              <span className="text-muted-foreground inline-flex min-w-0 items-center gap-1">
                <OriginIcon className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">
                  {origin.kind === "bot" ? text.bot(origin.name) : text.routine(origin.name)}
                </span>
              </span>
            ) : null}
            {time ? <span className="text-muted-foreground text-xs">{time}</span> : null}
          </div>
          {variant === "bubble" ? (
            <div className="bg-muted w-fit max-w-full min-w-0 rounded-2xl rounded-tl-md px-4 py-3">
              <ChatMessage variant="flat" {...message} className="max-w-full" />
            </div>
          ) : (
            <ChatMessage variant={variant} {...message} />
          )}
        </div>
      </div>
    );
  },
);
BotMessage.displayName = "BotMessage";

export { BotMessage };
