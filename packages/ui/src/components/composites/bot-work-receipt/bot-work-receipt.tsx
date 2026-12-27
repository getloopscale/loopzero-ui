"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { type BotFaceLook, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { useKeptFocus } from "../../../lib/bot-face/use-kept-focus.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { safeHref } from "../../../lib/safe-href.js";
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

const defaultLabels = (t: ReturnType<typeof useLabels>): BotWorkReceiptLabels => ({
  showAll: (count) => t("botWorkReceipt.showAll", { count }),
  showLess: t("botWorkReceipt.showLess"),
  undo: t("botWorkReceipt.undo"),
  undoing: t("botWorkReceipt.undoing"),
  undone: t("botWorkReceipt.undone"),
  undoError: t("botWorkReceipt.undoError"),
});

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
    const text = { ...defaultLabels(useLabels()), ...labels };
    const id = useId();
    const [open, setOpen] = useState(false);
    const { pending, error, run } = useBotAction();
    const { target, watch } = useKeptFocus<HTMLDivElement>(undone);
    const shown = open ? items : items.slice(0, FIRST_ITEMS);
    return (
      <article
        data-slot="bot-work-receipt"
        ref={ref}
        aria-labelledby={`${id}-summary`}
        className={cn(
          "border-border bg-card text-body-sm grid min-w-0 grid-cols-1 gap-3 rounded-lg border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex min-w-0 items-start gap-3">
          <BotFace look={face ?? botFaceFor(botName)} size={36} still className="shrink-0" />
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-0.5">
            <h3
              id={`${id}-summary`}
              className={cn(
                "text-body-md font-medium",
                undone && "text-muted-foreground line-through",
              )}
            >
              {summary}
            </h3>
            <p className="text-muted-foreground flex flex-wrap gap-x-3">
              <span>{botName}</span> {time ? <span>{time}</span> : null}
            </p>
          </div>
          <div
            ref={target}
            tabIndex={-1}
            role="status"
            className="text-muted-foreground focus-visible:ring-ring max-w-[40%] shrink-0 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            {undone ? text.undone : null}
          </div>
          {onUndo && !undone ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={pending}
              aria-describedby={`${id}-summary`}
              onClick={() => {
                watch();
                run(onUndo);
              }}
            >
              {pending ? text.undoing : text.undo}
            </Button>
          ) : null}
        </header>
        <ActionError what={text.undoError} reason={error} />
        {items.length > 0 ? (
          <ul
            id={`${id}-items`}
            aria-labelledby={`${id}-summary`}
            className="divide-border border-border grid grid-cols-1 divide-y border-t"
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
                      className="focus-visible:ring-ring -my-1 min-w-0 flex-1 basis-40 rounded-sm py-1 underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span className="min-w-0 flex-1 basis-40">{item.label}</span>
                  )}
                  {item.detail ? (
                    <span className="text-muted-foreground min-w-0">{item.detail}</span>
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
