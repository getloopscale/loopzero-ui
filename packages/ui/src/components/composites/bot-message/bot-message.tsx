import { CalendarClock, CornerDownRight } from "lucide-react";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { type BotFaceLook, type BotFaceMood, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { LabelText } from "../../../lib/i18n/label-text.client.js";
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

/** Whether there is anything to read, or a part that draws itself. */
const hasContent = ({ message, actions }: ChatMessageProps) =>
  Boolean(actions) || message.parts.some((part) => part.type !== "text" || part.text !== "");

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

function Origin({
  origin,
  labels,
}: Required<Pick<BotMessageProps, "origin">> & Pick<BotMessageProps, "labels">) {
  const { kind, name } = origin;
  if (kind === "bot") {
    return labels?.bot?.(name) ?? <LabelText id="botMessage.askedBy" params={{ name }} />;
  }
  if (labels?.routine) return labels.routine(name);
  if (!name) return <LabelText id="botMessage.routine" />;
  return <LabelText id="botMessage.namedRoutine" params={{ name }} />;
}

/** BotMessage: a `ChatMessage` signed by the bot that wrote it. */
const BotMessage = forwardRef<HTMLDivElement, BotMessageProps>(
  ({ className, name, face, mood, origin, time, labels, variant = "flat", ...message }, ref) => {
    const OriginIcon = origin?.kind === "bot" ? CornerDownRight : CalendarClock;
    return (
      <div
        data-slot="bot-message"
        ref={ref}
        className={cn("flex w-full min-w-0 items-start gap-3", className)}
      >
        <BotFace look={face ?? botFaceFor(name)} mood={mood} still={!mood} seed={name} size={32} />
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
          <div className="text-body-sm flex min-w-0 flex-wrap items-baseline gap-x-2 [overflow-wrap:anywhere]">
            <span className="min-w-0 font-medium">{name}</span>
            {origin ? (
              <span className="text-muted-foreground flex min-w-0 items-baseline gap-1">
                <OriginIcon className="size-3.5 shrink-0 translate-y-0.5" aria-hidden="true" />
                <span className="min-w-0">
                  <Origin origin={origin} labels={labels} />
                </span>
              </span>
            ) : null}
            {time ? <span className="text-muted-foreground text-xs">{time}</span> : null}
          </div>
          {variant === "bubble" ? (
            // Nothing written yet: a bubble around it would be an empty shape.
            hasContent(message) ? (
              <div className="bg-muted w-fit max-w-full min-w-0 rounded-2xl rounded-tl-md px-4 py-3">
                <ChatMessage variant="flat" {...message} className="max-w-full" />
              </div>
            ) : null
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
