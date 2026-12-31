"use client";

import { Pin, SmilePlus } from "lucide-react";
import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Button } from "../../primitives/button/index.js";
import { DropdownMenu } from "../../primitives/dropdown-menu/index.js";

/** The reactions offered when the app names none. */
export const MESSAGE_REACTIONS = ["👍", "❤️", "😄", "🎉", "👎"] as const;

export interface MessageMarksProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The reaction the message has. */
  reaction?: string;
  /** Default `MESSAGE_REACTIONS`. */
  reactions?: readonly string[];
  /** Called with the chosen reaction, or `undefined` when it is taken back. */
  onReact?: (reaction: string | undefined) => void;
  pinned?: boolean;
  /** Without it, the message cannot be pinned. */
  onPin?: (pinned: boolean) => void;
}

/**
 * MessageMarks: what a person leaves on a message, a reaction and a pin. Put it in the `actions` of
 * a `ChatMessage` or `BotMessage`. A mark that is set always shows. The buttons to set one keep their
 * place and appear when the pointer or the keyboard is on the message, whose element needs the class
 * `group/message`; a touch screen always shows them.
 */
export const MessageMarks = forwardRef<HTMLDivElement, MessageMarksProps>(
  (
    {
      className,
      reaction,
      reactions = MESSAGE_REACTIONS,
      onReact,
      pinned = false,
      onPin,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const quiet =
      "pointer-fine:opacity-0 group-focus-within/message:opacity-100 group-hover/message:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100";
    return (
      <div
        data-slot="message-marks"
        ref={ref}
        className={cn("flex min-h-8 items-center gap-1", className)}
        {...props}
      >
        {reaction === undefined ? null : (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            aria-label={t("messageMarks.takeBack", { reaction })}
            onClick={() => onReact?.(undefined)}
          >
            <span aria-hidden="true">{reaction}</span>
          </Button>
        )}
        {onReact === undefined || reaction !== undefined ? null : (
          <DropdownMenu>
            <DropdownMenu.Trigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className={quiet}
                aria-label={t("messageMarks.react")}
              >
                <SmilePlus />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="start" className="flex min-w-0 gap-1">
              {reactions.map((one) => (
                <DropdownMenu.Item
                  key={one}
                  className="size-9 justify-center text-lg"
                  onSelect={() => onReact(one)}
                >
                  {one}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu>
        )}
        {onPin === undefined ? null : (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={pinned ? undefined : quiet}
            aria-label={t(pinned ? "messageMarks.unpin" : "messageMarks.pin")}
            onClick={() => onPin(!pinned)}
          >
            <Pin className={pinned ? "fill-current" : undefined} />
          </Button>
        )}
      </div>
    );
  },
);
MessageMarks.displayName = "MessageMarks";
