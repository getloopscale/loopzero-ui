"use client";

import { Search } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId, useRef, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { type BotFaceLook, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { useKeptFocus } from "../../../lib/bot-face/use-kept-focus.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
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

const defaultLabels = (t: ReturnType<typeof useLabels>): BotGalleryLabels => ({
  list: t("botGallery.list"),
  search: t("botGallery.search"),
  categories: t("botGallery.categories"),
  all: t("botGallery.all"),
  author: (name) => t("botGallery.author", { name }),
  add: t("botGallery.add"),
  adding: t("bot.adding"),
  added: t("botGallery.added"),
  addError: t("botGallery.addError"),
  results: (count) => t("botGallery.results", { count }),
  noResultsTitle: t("botGallery.noResultsTitle"),
  noResultsDescription: t("botGallery.noResultsDescription"),
  clear: t("botGallery.clear"),
  emptyTitle: t("botGallery.emptyTitle"),
  emptyDescription: t("botGallery.emptyDescription"),
  loading: t("bot.loading"),
  error: t("bot.loadError"),
  retry: t("bot.retry"),
});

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
}: {
  bot: GalleryBot;
  onAdd?: (id: string) => unknown;
  text: BotGalleryLabels;
}) {
  const nameId = useId();
  const { pending, error, run } = useBotAction();
  const { target, watch } = useKeptFocus<HTMLSpanElement>(bot.added === true);
  const author = bot.author ? text.author(bot.author) : undefined;
  return (
    <li className="border-border bg-card flex min-w-0 flex-col gap-3 rounded-xl border p-4">
      <div className="flex min-w-0 items-start gap-3">
        <BotFace
          look={bot.face ?? botFaceFor(bot.id)}
          size={56}
          still
          followPointer="hover"
          className="shrink-0"
        />
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-0.5">
          <h3 id={nameId} className="text-body-md font-medium">
            {bot.name}
          </h3>
          <p className="text-body-sm text-muted-foreground">{bot.role}</p>
        </div>
      </div>
      <ActionError what={text.addError} reason={error} />
      <div className="mt-auto flex min-h-9 min-w-0 items-center justify-between gap-3">
        <span title={author} className="text-muted-foreground min-w-0 truncate text-xs">
          {author}
        </span>
        {bot.added ? (
          <span
            ref={target}
            tabIndex={-1}
            className="text-body-sm text-muted-foreground focus-visible:ring-ring max-w-[60%] shrink-0 rounded-sm px-3 focus-visible:ring-2 focus-visible:outline-none"
          >
            {text.added}
          </span>
        ) : onAdd ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={pending}
            aria-describedby={nameId}
            onClick={() => {
              watch();
              run(() => onAdd(bot.id));
            }}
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
    const text = { ...defaultLabels(useLabels()), ...labels };
    const search = useRef<HTMLInputElement>(null);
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
        <div role="status" className={GRID}>
          <span className="sr-only">{text.loading}</span>
          {["a", "b", "c", "d"].map((card) => (
            <Skeleton key={card} className="h-36 rounded-xl" aria-hidden="true" />
          ))}
        </div>
      );
    } else if (bots.length === 0) {
      content = <EmptyState title={text.emptyTitle} description={text.emptyDescription} />;
    } else {
      content = (
        <>
          <div className="grid min-w-0 grid-cols-1 gap-3">
            <div className="relative max-w-sm">
              <Search
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                ref={search}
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
                      "text-body-sm min-h-8 max-w-full rounded-full border px-3 transition-colors",
                      "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                      option === current
                        ? "border-action bg-action text-action-foreground"
                        : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {option ?? text.all}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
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
                    search.current?.focus();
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
        className={cn("grid min-w-0 grid-cols-1 gap-5 [overflow-wrap:anywhere]", className)}
        {...props}
      >
        {content}
      </div>
    );
  },
);
BotGallery.displayName = "BotGallery";

export { BotGallery };
