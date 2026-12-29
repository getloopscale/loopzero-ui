"use client";

import { ArrowDown } from "lucide-react";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { Children, forwardRef, isValidElement, useCallback, useRef, useState } from "react";
import { useStickToBottom } from "../../../hooks/use-stick-to-bottom/index.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { LiveRegionProvider } from "../../../lib/live-region-context.js";
import { VirtualMessages, type VirtualMessagesHandle } from "./virtual-messages.js";

export interface ChatThreadProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Make the thread scroll by itself: it follows the answer while it is written, stops when the
   * person scrolls up, and shows a button that goes back to the end. Give the thread a height
   * through `className` (`h-full`, `max-h-96`, `min-h-0 flex-1`). Default false: the thread is as
   * tall as its messages and the page around it scrolls.
   */
  stickToBottom?: boolean;
  /**
   * Keep only the messages near the view in the page, for conversations with hundreds of them.
   * Implies `stickToBottom`. Each child is one message and needs a stable `key`.
   */
  virtualized?: boolean;
  /** Height a message is given before it is measured, in px. Only with `virtualized`. Default 120. */
  estimatedMessageHeight?: number;
  /** Classes of the column of messages when the thread scrolls by itself. */
  contentClassName?: string;
}

/**
 * ChatThread — the messages of a conversation, one under the other.
 *
 * It is the outer live region and wraps children in LiveRegionProvider, so nested
 * AgentStreaming / AgentErrorCard / Skeleton do not announce the same thing twice.
 *
 * With `stickToBottom` the root holds the scroll area and the button; `ref` and the remaining
 * props go to the scroll area. Setting its `scrollTop` to the end starts following again, which
 * is what an app does when the person sends a message.
 */
const ChatThread = forwardRef<HTMLDivElement, ChatThreadProps>(
  (
    { stickToBottom, virtualized, estimatedMessageHeight, contentClassName, className, ...props },
    ref,
  ) => {
    if (stickToBottom || virtualized) {
      return (
        <ScrollingThread
          {...props}
          className={className}
          contentClassName={contentClassName}
          virtualized={virtualized}
          estimatedMessageHeight={estimatedMessageHeight}
          forwardedRef={ref}
        />
      );
    }
    return (
      <LiveRegionProvider value={true}>
        <div
          data-slot="chat-thread"
          ref={ref}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className={cn("flex min-w-0 flex-col gap-6", className)}
          {...props}
        />
      </LiveRegionProvider>
    );
  },
);
ChatThread.displayName = "ChatThread";

interface ScrollingThreadProps extends Omit<ChatThreadProps, "stickToBottom"> {
  forwardedRef: React.ForwardedRef<HTMLDivElement>;
}

function ScrollingThread({
  virtualized,
  estimatedMessageHeight = 120,
  contentClassName,
  className,
  children,
  forwardedRef,
  ...props
}: ScrollingThreadProps) {
  const t = useLabels();
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const { scrollRef, contentRef, isAtBottom, scrollToBottom } = useStickToBottom({
    follow: !virtualized,
  });
  const virtualMessages = useRef<VirtualMessagesHandle>(null);
  const setRefs = useCallback(
    (element: HTMLDivElement | null) => {
      scrollRef(element);
      setScroller(element);
      if (typeof forwardedRef === "function") forwardedRef(element);
      else if (forwardedRef) forwardedRef.current = element;
    },
    [scrollRef, forwardedRef],
  );

  return (
    <LiveRegionProvider value={true}>
      <div
        data-slot="chat-thread"
        className={cn("relative flex min-h-0 min-w-0 flex-col", className)}
      >
        <div
          ref={setRefs}
          role="log"
          aria-label={t("chatThread.label")}
          aria-live={virtualized ? "off" : "polite"}
          aria-relevant="additions"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to be reachable by keyboard
          tabIndex={0}
          {...props}
          data-slot="chat-thread-scroller"
          // `relative` keeps visually hidden text inside the scroll area. Without it that text is
          // placed at the end of the whole conversation and the page around the thread scrolls.
          className="focus-visible:ring-ring relative min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-md focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
        >
          <div
            ref={contentRef}
            className={cn("min-w-0", virtualized ? null : "flex flex-col gap-6", contentClassName)}
          >
            {virtualized ? (
              <VirtualMessages
                handleRef={virtualMessages}
                messages={toMessages(children)}
                scroller={scroller}
                following={isAtBottom}
                estimatedHeight={estimatedMessageHeight}
                gap={24}
              />
            ) : (
              children
            )}
          </div>
        </div>
        {isAtBottom ? null : (
          <button
            type="button"
            onClick={() => {
              scrollToBottom();
              // The virtualizer learns of a scroll from its event, which comes later. An answer
              // that starts in between would find it away from the end and not be followed.
              virtualMessages.current?.scrollToEnd();
              // The button goes away, and the focus would go with it.
              scroller?.focus({ preventScroll: true });
            }}
            className="border-border bg-card text-foreground text-label hover:bg-muted focus-visible:ring-ring duration-base ease-out-soft absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full border px-3 font-medium shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <ArrowDown className="size-4" aria-hidden="true" />
            {t("chatThread.jumpToLatest")}
          </button>
        )}
      </div>
    </LiveRegionProvider>
  );
}

function toMessages(children: ReactNode): ReactElement[] {
  return Children.toArray(children).filter((child): child is ReactElement => isValidElement(child));
}

export { ChatThread };
