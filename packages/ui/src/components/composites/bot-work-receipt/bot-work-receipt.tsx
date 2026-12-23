"use client";

import { forwardRef, useId, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { type BotFaceLook, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { safeHref } from "../../../lib/safe-href.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { BotFace } from "../../primitives/bot-face/index.js";
import { Button } from "../../primitives/button/index.js";

export interface BotWorkItem {
  id: string;
  /** What was touched: "Weekly digest, 12 Dec". */
  label: string;
  /** What happened to it, when the summary does not say. */
  detail?: string;
  /** Where to see it. A link that would run a script is shown as text. */
  href?: string;
}

export interface BotWorkReceiptLabels {
  showAll: (count: number) => string;
  showLess: string;
  undo: string;
  undoing: string;
  undone: string;
  undoError: string;
}

const DEFAULT_LABELS: BotWorkReceiptLabels = {
  showAll: (count) => `Show all ${count}`,
  showLess: "Show less",
  undo: "Undo",
  undoing: "Undoing",
  undone: "Undone",
  undoError: "It was not undone",
};

/** How many items show before the person asks for the rest. */
const FIRST_ITEMS = 3;

export interface BotWorkReceiptProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  botName: string;
  /** Without it, the bot gets a stable face from its name. */
  face?: BotFaceLook;
  /** What was done, with its number: "Archived 26 newsletters". */
  summary: string;
  /** When it was done, already formatted. */
  time?: ReactNode;
  /** Each thing the bot touched. */
  items?: BotWorkItem[];
  /** Takes the work back. The button waits for the promise; a rejection shows its message. */
  onUndo?: () => unknown;
  /** The work was taken back. */
  undone?: boolean;
  labels?: Partial<BotWorkReceiptLabels>;
}

/** BotWorkReceipt: what a bot did, item by item, with a way to take it back. */
const BotWorkReceipt = forwardRef<HTMLElement, BotWorkReceiptProps>(
  (
    {
      className,
      botName,
      face,
      summary,
      time,
      items = [],
      onUndo,
      undone = false,
      labels,
      ...props
    },
    ref,
  ) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const id = useId();
    const [open, setOpen] = useState(false);
    const { pending, error, run } = useAsyncAction();
    const shown = open ? items : items.slice(0, FIRST_ITEMS);
    return (
      <article
        data-slot="bot-work-receipt"
        ref={ref}
        aria-labelledby={`${id}-summary`}
        className={cn(
          "grid min-w-0 gap-3 rounded-lg border border-border bg-card p-4 text-body-sm",
          className,
        )}
        {...props}
      >
        <header className="flex min-w-0 items-start gap-3">
          <BotFace look={face ?? botFaceFor(botName)} size={36} still className="shrink-0" />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <h3
              id={`${id}-summary`}
              className={cn(
                "break-words font-medium text-body-md",
                undone && "text-muted-foreground line-through",
              )}
            >
              {summary}
            </h3>
            <p className="break-words text-muted-foreground">
              {botName}
              {time ? <> · {time}</> : null}
            </p>
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: a live region; <output> is meant for the result of a form control */}
          <div role="status" className="shrink-0 text-muted-foreground">
            {undone ? text.undone : null}
          </div>
          {onUndo && !undone ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={pending}
              aria-describedby={`${id}-summary`}
              onClick={() => run(onUndo)}
            >
              {pending ? text.undoing : text.undo}
            </Button>
          ) : null}
        </header>
        {error ? (
          <p role="alert" className="break-words text-destructive">
            {text.undoError}: {error}
          </p>
        ) : null}
        {items.length > 0 ? (
          <ul
            id={`${id}-items`}
            aria-labelledby={`${id}-summary`}
            className="grid divide-y divide-border border-border border-t"
          >
            {shown.map((item) => {
              const href = safeHref(item.href);
              return (
                <li key={item.id} className="flex min-w-0 flex-wrap gap-x-3 gap-y-0.5 py-2">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="min-w-0 flex-1 basis-40 break-words underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span className="min-w-0 flex-1 basis-40 break-words">{item.label}</span>
                  )}
                  {item.detail ? (
                    <span className="min-w-0 break-words text-muted-foreground">{item.detail}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
        {items.length > FIRST_ITEMS ? (
          <Button
            size="sm"
            variant="ghost"
            className="-ml-3 w-fit"
            aria-expanded={open}
            aria-controls={`${id}-items`}
            onClick={() => setOpen(!open)}
          >
            {open ? text.showLess : text.showAll(items.length)}
          </Button>
        ) : null}
      </article>
    );
  },
);
BotWorkReceipt.displayName = "BotWorkReceipt";

export { BotWorkReceipt };
