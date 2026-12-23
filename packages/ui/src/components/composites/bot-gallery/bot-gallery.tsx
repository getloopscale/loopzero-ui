"use client";

import { Search } from "lucide-react";
import { forwardRef, useId, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { type BotFaceLook, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Alert } from "../../primitives/alert/index.js";
import { BotFace } from "../../primitives/bot-face/index.js";
import { Button } from "../../primitives/button/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";
import { Input } from "../../primitives/input/index.js";
import { Skeleton } from "../../primitives/skeleton/index.js";

export interface GalleryBot {
  id: string;
  name: string;
  /** One line: what the bot is for. */
  role: string;
  /** Without it, the bot gets a stable face from its id. */
  face?: BotFaceLook;
  /** The group it is filed under, as the person reads it: "Marketing". */
  category?: string;
  /** Who made it. */
  author?: string;
  /** It is already in the team. */
  added?: boolean;
}

export interface BotGalleryLabels {
  /** Accessible name of the list. */
  list: string;
  search: string;
  categories: string;
  all: string;
  author: (name: string) => string;
  add: string;
  adding: string;
  added: string;
  addError: string;
  /** Announced when the search or the category changes what is shown. */
  results: (count: number) => string;
  noResultsTitle: string;
  noResultsDescription: string;
  clear: string;
  emptyTitle: string;
  emptyDescription: string;
  loading: string;
  error: string;
  retry: string;
}

const DEFAULT_LABELS: BotGalleryLabels = {
  list: "Ready-made bots",
  search: "Search bots",
  categories: "Category",
  all: "All",
  author: (name) => `By ${name}`,
  add: "Add",
  adding: "Adding",
  added: "Added",
  addError: "The bot was not added",
  results: (count) => (count === 1 ? "1 bot" : `${count} bots`),
  noResultsTitle: "No bot matches",
  noResultsDescription: "Try another word or look in every category.",
  clear: "Clear the search",
  emptyTitle: "No ready-made bots yet",
  emptyDescription: "Bots that can be added to the team show up here.",
  loading: "Loading bots",
  error: "The bots did not load",
  retry: "Try again",
};

export interface BotGalleryProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  bots: GalleryBot[];
  /** Adds a bot to the team. Its button waits for the promise; a rejection shows its message. */
  onAdd?: (id: string) => unknown;
  loading?: boolean;
  /** Why the bots did not load. Shown in place of the list. */
  error?: string;
  onRetry?: () => void;
  labels?: Partial<BotGalleryLabels>;
}

const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3";

/** Lower case without accents, so "analise" finds "Análise". */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

function GalleryCard({
  bot,
  onAdd,
  text,
}: { bot: GalleryBot; onAdd?: (id: string) => unknown; text: BotGalleryLabels }) {
  const nameId = useId();
  const { pending, error, run } = useAsyncAction();
  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex min-w-0 items-start gap-3">
        <BotFace look={bot.face ?? botFaceFor(bot.id)} size={56} still className="shrink-0" />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h3 id={nameId} className="break-words font-medium text-body-md">
            {bot.name}
          </h3>
          <p className="break-words text-body-sm text-muted-foreground">{bot.role}</p>
        </div>
      </div>
      {error ? (
        <p role="alert" className="break-words text-body-sm text-destructive">
          {text.addError}: {error}
        </p>
      ) : null}
      <div className="mt-auto flex min-h-9 min-w-0 items-center justify-between gap-3">
        <span className="min-w-0 truncate text-muted-foreground text-xs">
          {bot.author ? text.author(bot.author) : null}
        </span>
        {bot.added ? (
          <span className="shrink-0 px-3 text-body-sm text-muted-foreground">{text.added}</span>
        ) : onAdd ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={pending}
            aria-describedby={nameId}
            onClick={() => run(() => onAdd(bot.id))}
          >
            {pending ? text.adding : text.add}
          </Button>
        ) : null}
      </div>
    </li>
  );
}

/** BotGallery: ready-made bots to add to the team, found by category or by search. */
const BotGallery = forwardRef<HTMLDivElement, BotGalleryProps>(
  ({ className, bots, onAdd, loading = false, error, onRetry, labels, ...props }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<string>();
    const categories = [...new Set(bots.flatMap((bot) => bot.category ?? []))];
    // A category whose last bot is gone would leave the list empty with no button to press.
    const current = category !== undefined && categories.includes(category) ? category : undefined;
    const words = plain(query).split(/\s+/).filter(Boolean);
    const shown = bots.filter((bot) => {
      if (current !== undefined && bot.category !== current) return false;
      const about = plain([bot.name, bot.role, bot.category, bot.author].filter(Boolean).join(" "));
      return words.every((word) => about.includes(word));
    });

    let content: ReactNode;
    if (error) {
      content = (
        <Alert
          intent="destructive"
          title={text.error}
          description={error}
          action={
            onRetry ? (
              <Button size="sm" variant="secondary" onClick={onRetry}>
                {text.retry}
              </Button>
            ) : undefined
          }
        />
      );
    } else if (loading) {
      content = (
        // biome-ignore lint/a11y/useSemanticElements: a live region; <output> is meant for the result of a form control
        <div role="status" className={GRID}>
          <span className="sr-only">{text.loading}</span>
          {["a", "b", "c", "d"].map((card) => (
            <Skeleton key={card} className="h-36 rounded-lg" aria-hidden="true" />
          ))}
        </div>
      );
    } else if (bots.length === 0) {
      content = <EmptyState title={text.emptyTitle} description={text.emptyDescription} />;
    } else {
      content = (
        <>
          <div className="grid min-w-0 gap-3">
            <div className="relative max-w-sm">
              <Search
                className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label={text.search}
                placeholder={text.search}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
              />
            </div>
            {categories.length > 1 ? (
              // biome-ignore lint/a11y/useSemanticElements: a fieldset brings form semantics to buttons that submit nothing
              <div role="group" aria-label={text.categories} className="flex flex-wrap gap-1.5">
                {[undefined, ...categories].map((option) => (
                  <button
                    key={option ?? ""}
                    type="button"
                    aria-pressed={option === current}
                    onClick={() => setCategory(option)}
                    className={cn(
                      "min-h-8 rounded-full border px-3 text-body-sm transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      option === current
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {option ?? text.all}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: a live region; <output> is meant for the result of a form control */}
          <p role="status" className="sr-only">
            {text.results(shown.length)}
          </p>
          {shown.length > 0 ? (
            <ul aria-label={text.list} className={GRID}>
              {shown.map((bot) => (
                <GalleryCard key={bot.id} bot={bot} onAdd={onAdd} text={text} />
              ))}
            </ul>
          ) : (
            <EmptyState
              title={text.noResultsTitle}
              description={text.noResultsDescription}
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    setCategory(undefined);
                  }}
                >
                  {text.clear}
                </Button>
              }
            />
          )}
        </>
      );
    }
    return (
      <div
        data-slot="bot-gallery"
        ref={ref}
        className={cn("grid min-w-0 gap-5", className)}
        {...props}
      >
        {content}
      </div>
    );
  },
);
BotGallery.displayName = "BotGallery";

export { BotGallery };
