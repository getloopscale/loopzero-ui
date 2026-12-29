"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type ReactElement,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

/** How long a message has to stay the same before it is read out. */
const SETTLED_MS = 700;

export interface VirtualMessagesHandle {
  scrollToEnd: () => void;
}

interface VirtualMessagesProps {
  handleRef: Ref<VirtualMessagesHandle>;
  messages: ReactElement[];
  scroller: HTMLElement | null;
  /** Whether the end is being followed. */
  following: boolean;
  estimatedHeight: number;
  gap: number;
}

/**
 * The messages of a thread, of which only the ones near the view are in the page.
 *
 * The scroll area cannot be the live region here: scrolling up mounts old messages, and a screen
 * reader would read them as new. A hidden region outside the list says each new message once,
 * when it stops changing.
 */
export function VirtualMessages({
  handleRef,
  messages,
  scroller,
  following,
  estimatedHeight,
  gap,
}: VirtualMessagesProps) {
  const keys = messages.map((message) => String(message.key));
  const { spoken, unspoken, watch } = useAnnouncements(keys);

  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => scroller,
    estimateSize: () => estimatedHeight,
    getItemKey: (index) => keys[index] as string,
    gap,
    overscan: 4,
    anchorTo: "end",
    followOnAppend: true,
    // Without a threshold it never counts as at the end, so a first small step up is not undone.
    scrollEndThreshold: following ? 24 : -1,
    // Something to draw before the scroll area has been measured, as on a server.
    initialRect: { width: 0, height: 800 },
    initialOffset: () => messages.length * (estimatedHeight + gap),
    // A message that was not read out yet stays in the page, wherever the reader is.
    rangeExtractor: ({ startIndex, endIndex, overscan, count }) => {
      const from = Math.max(0, startIndex - overscan);
      const to = Math.min(count - 1, endIndex + overscan);
      const indexes = Array.from({ length: to - from + 1 }, (_, i) => from + i);
      for (let i = Math.max(0, count - unspoken); i < count; i++) {
        if (i < from || i > to) indexes.push(i);
      }
      return indexes.sort((a, b) => a - b);
    },
  });

  useImperativeHandle(handleRef, () => ({ scrollToEnd: () => virtualizer.scrollToEnd() }), [
    virtualizer,
  ]);

  return (
    <>
      <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
        {virtualizer.getVirtualItems().map((item) => (
          <div
            key={item.key}
            data-index={item.index}
            ref={(element) => {
              virtualizer.measureElement(element);
              if (element) watch(String(item.key), element);
            }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${item.start}px)`,
            }}
          >
            {messages[item.index]}
          </div>
        ))}
      </div>
      <div className="sr-only" aria-live="polite" aria-relevant="additions">
        {spoken.map(({ id, text }) => (
          <p key={id}>{text}</p>
        ))}
      </div>
    </>
  );
}

interface Spoken {
  id: number;
  text: string;
}

/** Reads out the messages added at the end after the first render, each once it has settled. */
function useAnnouncements(keys: string[]) {
  const [spoken, setSpoken] = useState<Spoken[]>([]);
  const [lastKey, setLastKey] = useState(keys.at(-1));
  const waiting = useRef(new Map<string, () => void>());
  const nextId = useRef(0);
  const [pending, setPending] = useState<string[]>([]);

  // Older messages loaded at the top are not news: only what follows the last known one is.
  if (keys.at(-1) !== lastKey) {
    const known = keys.indexOf(lastKey ?? "");
    setLastKey(keys.at(-1));
    const added = known === -1 && keys.length > 1 ? keys.slice(-1) : keys.slice(known + 1);
    if (added.length > 0) setPending([...pending, ...added]);
  }

  useEffect(() => {
    const timers = waiting.current;
    return () => {
      for (const stop of timers.values()) stop();
      timers.clear();
    };
  }, []);

  const watch = (key: string, element: HTMLElement) => {
    if (!pending.includes(key) || waiting.current.has(key)) return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new MutationObserver(() => restart());
    const stop = () => {
      clearTimeout(timer);
      observer.disconnect();
    };
    const restart = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // biome-ignore lint/performance/useDomNodeTextContent: textContent glues the words of two paragraphs together
        const text = (element.innerText ?? element.textContent ?? "").trim();
        // An assistant message is often mounted empty and filled later.
        if (text === "") return;
        stop();
        waiting.current.delete(key);
        setPending((rest) => rest.filter((other) => other !== key));
        nextId.current += 1;
        const id = nextId.current;
        // The few last ones are enough: only additions are read.
        setSpoken((all) => [...all.slice(-4), { id, text }]);
      }, SETTLED_MS);
    };
    waiting.current.set(key, stop);
    observer.observe(element, { childList: true, characterData: true, subtree: true });
    restart();
  };

  const firstPending = keys.findIndex((key) => pending.includes(key));
  return { spoken, unspoken: firstPending === -1 ? 0 : keys.length - firstPending, watch };
}
