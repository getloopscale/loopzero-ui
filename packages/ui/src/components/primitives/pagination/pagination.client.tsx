import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import type { HTMLAttributes, KeyboardEvent, MouseEvent } from "react";
import { forwardRef, useEffect, useRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { computePageRange } from "../../../lib/page-range.js";

/**
 * Pagination — accessible page-number navigation primitive.
 *
 * Renders a `<nav aria-label="Pagination">` containing a button group:
 * `[<<] [<] 1 ... 5 6 [7] 8 9 ... 42 [>] [>>]`. The active page carries
 * `aria-current="page"`. Keyboard navigation (ArrowLeft / ArrowRight /
 * Home / End) is wired on the nav. Focus moves to the current page when the
 * focused button leaves the range or becomes disabled. Ellipses are rendered as
 * non-interactive `<span>` elements with `aria-hidden`.
 *
 * Renders nothing when `totalPages <= 1` (the page is the whole list).
 *
 * `siblingCount` controls how many neighbors of the current page are
 * always visible (default 1 → "5 6 [7] 8 9"). `showJumpButtons`
 * toggles the first/last `<<` / `>>` buttons.
 *
 * Consumers control state (`currentPage`) and are responsible for any
 * URL routing — the buttons are `<button>`, not `<a>`.
 *
 * @example
 *   <Pagination
 *     currentPage={page}
 *     totalPages={42}
 *     onPageChange={setPage}
 *   />
 */
export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Neighbors of current page that stay visible. Default 1. */
  siblingCount?: number;
  /** Render `<<` / `>>` first/last buttons. Default true. */
  showJumpButtons?: boolean;
  /** Size variant. Default md. */
  size?: "sm" | "md";
}

const SIZE: Record<NonNullable<PaginationProps["size"]>, string> = {
  sm: "h-7 min-w-7 px-1 text-label",
  md: "h-8 min-w-8 px-1 text-body-sm",
};

const ICON_SIZE: Record<NonNullable<PaginationProps["size"]>, string> = {
  sm: "size-3",
  md: "size-3.5",
};

/** On a phone the row has no room for these two, and the first and last page are in it already. */
const JUMP = "hidden sm:inline-flex";

const Pagination = forwardRef<HTMLElement, PaginationProps>(
  (
    {
      className,
      currentPage,
      totalPages,
      onPageChange,
      siblingCount = 1,
      showJumpButtons = true,
      size = "md",
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    // The nav to bring focus back into after the page changes.
    const refocus = useRef<HTMLElement | null>(null);
    // biome-ignore lint/correctness/useExhaustiveDependencies: it runs after the page has changed
    useEffect(() => {
      const nav = refocus.current;
      refocus.current = null;
      const focused = document.activeElement;
      if (nav && (focused === document.body || nav.contains(focused)))
        nav.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
    }, [currentPage]);

    if (totalPages <= 1) {
      return null;
    }

    const range = computePageRange(currentPage, totalPages, siblingCount);
    const prevDisabled = currentPage <= 1;
    const nextDisabled = currentPage >= totalPages;
    const sizeClass = SIZE[size];
    const iconClass = ICON_SIZE[size];

    const buttonBase = cn(
      "inline-flex items-center justify-center rounded-md font-mono tabular-nums",
      "transition-colors",
      "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
      sizeClass,
    );

    function go(page: number) {
      const clamped = Math.max(1, Math.min(totalPages, page));
      if (clamped !== currentPage) onPageChange(clamped);
    }

    /** For the buttons that are disabled once their target page is reached. */
    function step(e: MouseEvent<HTMLElement>, page: number) {
      if (page <= 1 || page >= totalPages) refocus.current = e.currentTarget.closest("nav");
      go(page);
    }

    function move(e: KeyboardEvent<HTMLElement>, page: number) {
      e.preventDefault();
      if (Math.max(1, Math.min(totalPages, page)) !== currentPage)
        refocus.current = e.currentTarget;
      go(page);
    }

    function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
      if (e.key === "ArrowLeft") {
        move(e, currentPage - 1);
      } else if (e.key === "ArrowRight") {
        move(e, currentPage + 1);
      } else if (e.key === "Home") {
        move(e, 1);
      } else if (e.key === "End") {
        move(e, totalPages);
      }
    }

    return (
      <nav
        data-slot="pagination"
        ref={ref}
        aria-label={t("pagination.label")}
        onKeyDown={handleKeyDown}
        className={cn("flex flex-wrap items-center gap-1", className)}
        {...props}
      >
        {showJumpButtons ? (
          <button
            type="button"
            onClick={(e) => step(e, 1)}
            disabled={prevDisabled}
            aria-label={t("pagination.first")}
            aria-disabled={prevDisabled || undefined}
            className={cn(
              buttonBase,
              JUMP,
              "text-foreground hover:bg-muted",
              prevDisabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
            )}
          >
            <ChevronsLeft aria-hidden="true" className={iconClass} />
          </button>
        ) : null}
        <button
          type="button"
          onClick={(e) => step(e, currentPage - 1)}
          disabled={prevDisabled}
          aria-label={t("pagination.previous")}
          aria-disabled={prevDisabled || undefined}
          className={cn(
            buttonBase,
            "text-foreground hover:bg-muted",
            prevDisabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
          )}
        >
          <ChevronLeft aria-hidden="true" className={iconClass} />
        </button>
        {range.map((item) => {
          if (item === "ellipsis-start" || item === "ellipsis-end") {
            return (
              <span
                key={item}
                aria-hidden="true"
                className={cn(
                  "text-muted-foreground inline-flex items-center justify-center",
                  sizeClass,
                )}
              >
                …
              </span>
            );
          }
          const isActive = item === currentPage;
          return (
            <button
              key={item}
              type="button"
              onClick={() => go(item)}
              aria-label={t("pagination.page", { page: item })}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                buttonBase,
                isActive
                  ? "bg-primary text-primary-foreground hover:bg-primary"
                  : "text-foreground hover:bg-muted",
              )}
            >
              {item}
            </button>
          );
        })}
        <button
          type="button"
          onClick={(e) => step(e, currentPage + 1)}
          disabled={nextDisabled}
          aria-label={t("pagination.next")}
          aria-disabled={nextDisabled || undefined}
          className={cn(
            buttonBase,
            "text-foreground hover:bg-muted",
            nextDisabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
          )}
        >
          <ChevronRight aria-hidden="true" className={iconClass} />
        </button>
        {showJumpButtons ? (
          <button
            type="button"
            onClick={(e) => step(e, totalPages)}
            disabled={nextDisabled}
            aria-label={t("pagination.last")}
            aria-disabled={nextDisabled || undefined}
            className={cn(
              buttonBase,
              JUMP,
              "text-foreground hover:bg-muted",
              nextDisabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
            )}
          >
            <ChevronsRight aria-hidden="true" className={iconClass} />
          </button>
        ) : null}
      </nav>
    );
  },
);
Pagination.displayName = "Pagination";

export { Pagination };
