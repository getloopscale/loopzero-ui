import { useCallback, useLayoutEffect, useRef, useState } from "react";

export interface UseStickToBottomOptions {
  /** Distance from the end, in px, that still counts as the end. Default 24. */
  threshold?: number;
  /** Scroll as the content grows. Turn off when something else already does. Default true. */
  follow?: boolean;
}

export interface StickToBottom<Scroller extends HTMLElement, Content extends HTMLElement> {
  /** Goes on the element that scrolls. */
  scrollRef: (element: Scroller | null) => void;
  /** Goes on the element inside it whose height grows. */
  contentRef: (element: Content | null) => void;
  /** Whether new content is being followed. */
  isAtBottom: boolean;
  /** Go to the end and follow it again. */
  scrollToBottom: () => void;
}

/**
 * Keeps a scroll area at its end while its content grows, until the person scrolls up. Following
 * starts again when they come back to the end or `scrollToBottom` is called.
 */
export function useStickToBottom<
  Scroller extends HTMLElement = HTMLDivElement,
  Content extends HTMLElement = HTMLDivElement,
>({
  threshold = 24,
  follow = true,
}: UseStickToBottomOptions = {}): StickToBottom<Scroller, Content> {
  const [scroller, scrollRef] = useState<Scroller | null>(null);
  const [content, contentRef] = useState<Content | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const stuck = useRef(true);

  const scrollToBottom = useCallback(() => {
    stuck.current = true;
    setIsAtBottom(true);
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [scroller]);

  // A layout effect, so an open conversation is first painted at its end.
  useLayoutEffect(() => {
    if (!scroller) return;
    if (follow && stuck.current) scroller.scrollTop = scroller.scrollHeight;
    let last = scroller.scrollTop;

    const onScroll = () => {
      const top = scroller.scrollTop;
      const distance = scroller.scrollHeight - scroller.clientHeight - top;
      // Any step up lets go, even one inside the threshold: otherwise the next token would pull
      // the reader back. Content that shrinks also moves the position up, and ends at zero.
      if (top < last && distance > 1) stuck.current = false;
      else if (distance <= threshold) stuck.current = true;
      last = top;
      setIsAtBottom(stuck.current);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });

    let observer: ResizeObserver | undefined;
    if (follow && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        if (stuck.current) scroller.scrollTop = scroller.scrollHeight;
      });
      observer.observe(scroller);
      if (content) observer.observe(content);
    }
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, [scroller, content, follow, threshold]);

  return { scrollRef, contentRef, isAtBottom, scrollToBottom };
}
