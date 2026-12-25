import { ChevronRight } from "lucide-react";
import type { HTMLAttributes, KeyboardEvent, ReactNode, Ref } from "react";
import { Fragment, forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { Labelled } from "../../../lib/i18n/labelled.client.js";

/**
 * TopNav — horizontal app bar (64px).
 *
 * Composition:
 *   <TopNav>
 *     <TopNav.Left>
 *       <TopNav.Breadcrumbs items={[{label: "acme"}, {label: "api"}]} />
 *     </TopNav.Left>
 *     <TopNav.Center>…segmented switcher…</TopNav.Center>
 *     <TopNav.Right>…actions…</TopNav.Right>
 *   </TopNav>
 *
 * Variant — hairline bottom border. No glass/blur (anti-glass guideline).
 *
 * `TopNav.Center` is hidden below the `md` breakpoint. An app whose switcher sits there offers the
 * same choice somewhere else on a phone, or shows it with `className="flex"`.
 */

const Root = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <header
      data-slot="top-nav"
      ref={ref}
      className={cn(
        "border-border/40 bg-card flex h-16 items-center justify-between gap-4 border-b px-6",
        className,
      )}
      {...props}
    />
  ),
);
Root.displayName = "TopNav";

const Left = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      data-slot="top-nav-left"
      ref={ref}
      className={cn("flex min-w-0 flex-1 items-center gap-3", className)}
      {...props}
    />
  ),
);
Left.displayName = "TopNav.Left";

const Center = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      data-slot="top-nav-center"
      ref={ref}
      className={cn("hidden flex-1 justify-center md:flex", className)}
      {...props}
    />
  ),
);
Center.displayName = "TopNav.Center";

const Right = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      data-slot="top-nav-right"
      ref={ref}
      className={cn("flex flex-1 items-center justify-end gap-2 max-md:flex-initial", className)}
      {...props}
    />
  ),
);
Right.displayName = "TopNav.Right";

interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
}

interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
}

/**
 * TopNav.Breadcrumbs — data-driven trail embedded in the app bar.
 *
 * Prefer the standalone `Breadcrumb` primitive for new code: it composes
 * router links via `asChild`, models the current page (`Breadcrumb.Page`)
 * and collapsed levels (`Breadcrumb.Ellipsis`), and guards hrefs via
 * safe-href. This sub stays for backward compatibility (plan ADR D2,
 * M0 breadcrumb-walking-skeleton) and will be reimplemented on top of the
 * primitive in a future minor without API change.
 */
const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  ({ className, items, ...props }, ref) =>
    items.length === 0 ? null : (
      <Labelled
        as="nav"
        labelId="topNav.breadcrumbs"
        data-slot="top-nav-breadcrumbs"
        ref={ref}
        className={cn("text-body-sm flex min-w-0 items-center gap-1.5", className)}
        {...props}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const title = typeof item.label === "string" ? item.label : undefined;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: a level is its position, and two levels may share a label
            <Fragment key={idx}>
              {item.href && !isLast ? (
                <a
                  href={item.href}
                  title={title}
                  className={cn(
                    "text-muted-foreground hover:text-foreground min-w-6 truncate rounded-sm py-1 font-sans transition-colors",
                    "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                  )}
                >
                  {item.label}
                </a>
              ) : (
                <span
                  title={title}
                  className={cn(
                    "min-w-6 truncate font-sans",
                    isLast ? "text-foreground font-medium" : "text-muted-foreground",
                  )}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <ChevronRight
                  className="text-muted-foreground size-3.5 shrink-0"
                  aria-hidden="true"
                />
              ) : null}
            </Fragment>
          );
        })}
      </Labelled>
    ),
);
Breadcrumbs.displayName = "TopNav.Breadcrumbs";

interface ModeSwitcherOption {
  value: string;
  label: ReactNode;
}

interface ModeSwitcherProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string;
  options: ModeSwitcherOption[];
  onChange?: (value: string) => void;
  /** Accessible label for the radiogroup. @default "Mode" */
  ariaLabel?: string;
}

/**
 * TopNav.ModeSwitcher — segmented control (Chat / Code / Infra).
 *
 * ARIA semantics: `role="radiogroup"` + `role="radio"` per option, with roving
 * tabindex and full keyboard navigation (Arrow keys + Home/End). Per WAI-ARIA
 * radiogroup pattern, exactly one option has `tabIndex=0` (the active one) and
 * the rest have `tabIndex=-1`, so Tab moves in and Tab moves out.
 *
 * Stateless: pass `value` + `onChange`.
 */
const ModeSwitcher = forwardRef<HTMLDivElement, ModeSwitcherProps>(
  ({ className, value, options, onChange, ariaLabel, onKeyDown, ...props }, ref) => {
    if (options.length === 0) return null;
    // One option always takes Tab, also when `value` matches none of them.
    const current = Math.max(
      options.findIndex((o) => o.value === value),
      0,
    );
    const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(e as KeyboardEvent<HTMLDivElement>);
      if (!onChange || e.defaultPrevented) return;
      let nextIdx: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        nextIdx = (current + 1) % options.length;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        nextIdx = (current - 1 + options.length) % options.length;
      } else if (e.key === "Home") {
        nextIdx = 0;
      } else if (e.key === "End") {
        nextIdx = options.length - 1;
      }
      if (nextIdx === null) return;
      e.preventDefault();
      const target = options[nextIdx];
      if (!target) return;
      onChange(target.value);
      e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[nextIdx]?.focus();
    };

    return (
      <Labelled
        as="div"
        labelId="topNav.mode"
        data-slot="top-nav-mode-switcher"
        ref={ref as Ref<HTMLElement>}
        role="radiogroup"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className={cn(
          "border-border/60 bg-muted inline-flex items-center rounded-lg border p-1",
          className,
        )}
        {...props}
      >
        {options.map((opt, idx) => {
          const isActive = opt.value === value;
          return (
            // biome-ignore lint/a11y/useSemanticElements: WAI-ARIA radiogroup pattern requires role="radio" on buttons for segmented controls
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              tabIndex={idx === current ? 0 : -1}
              onClick={() => onChange?.(opt.value)}
              className={cn(
                "text-body-sm rounded-md px-3 py-1.5 font-sans font-medium",
                "duration-base ease-out-soft transition-colors",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                isActive
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </Labelled>
    );
  },
);
ModeSwitcher.displayName = "TopNav.ModeSwitcher";

const TopNav = /*#__PURE__*/ Object.assign(Root, {
  Left,
  Center,
  Right,
  Breadcrumbs,
  ModeSwitcher,
});

export { TopNav };
