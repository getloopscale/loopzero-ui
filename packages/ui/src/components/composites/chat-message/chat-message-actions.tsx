/**
 * `<ChatMessageActions>` + `<ChatMessageAction>` — footer toolbar for a chat
 * message (copy, regenerate, thumbs up/down, share, edit, …).
 *
 * Forked from `vercel/ai-elements` `<MessageActions>` + `<MessageAction>`
 * (Apache-2.0, see NOTICE). Adapted to LoopZeroUI primitives: `<Button>` and
 * `<Tooltip>` from `loopzero-ui` instead of shadcn.
 */
import type { ComponentProps, HTMLAttributes, JSX, ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import { Button } from "../../primitives/button/index.js";
import { Tooltip } from "../../primitives/tooltip/index.js";

export type ChatMessageActionsProps = HTMLAttributes<HTMLDivElement>;

export function ChatMessageActions({
  className,
  children,
  ...props
}: ChatMessageActionsProps): JSX.Element {
  return (
    <div
      data-slot="chat-message-actions"
      className={cn("flex items-center gap-1", className)}
      data-loopzero-chat-actions=""
      {...props}
    >
      {children}
    </div>
  );
}

export type ChatMessageActionProps = ComponentProps<typeof Button> & {
  /** Tooltip text, shown on hover and on keyboard focus. */
  tooltip?: string;
  /** Accessible label (used by screen readers when only an icon is visible). */
  label?: string;
  children?: ReactNode;
};

export function ChatMessageAction({
  tooltip,
  label,
  variant = "ghost",
  size = "icon",
  className,
  children,
  ...props
}: ChatMessageActionProps): JSX.Element {
  const button = (
    <Button
      data-slot="chat-message-action"
      type="button"
      variant={variant}
      size={size}
      className={cn(className)}
      {...props}
    >
      {children}
      <span className="sr-only">{label || tooltip}</span>
    </Button>
  );
  return tooltip ? <Tooltip label={tooltip}>{button}</Tooltip> : button;
}
