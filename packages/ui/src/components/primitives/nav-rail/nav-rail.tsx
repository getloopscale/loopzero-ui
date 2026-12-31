import type { ButtonHTMLAttributes, ElementType, HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/** `responsive` is a bar along the bottom on a phone and a column from the `md` breakpoint up. */
export type NavRailOrientation = "vertical" | "responsive";

export interface NavRailProps extends HTMLAttributes<HTMLElement> {
  orientation?: NavRailOrientation;
}

/**
 * NavRail: the places of an app, as a narrow column beside the screen. Every icon has its name
 * under it, so nobody has to hover to learn what it opens.
 *
 *   <NavRail aria-label="Places" orientation="responsive">
 *     <NavRail.Item icon={Bot} active>Bots</NavRail.Item>
 *     <NavRail.Item icon={ListChecks} count={2} countLabel="2 waiting">Tasks</NavRail.Item>
 *     <NavRail.Spacer />
 *     <NavRail.Item icon={Settings}>Settings</NavRail.Item>
 *   </NavRail>
 */
const Root = forwardRef<HTMLElement, NavRailProps>(
  ({ className, orientation = "vertical", ...props }, ref) => (
    <nav
      data-slot="nav-rail"
      data-orientation={orientation}
      ref={ref}
      className={cn(
        "group/rail border-border bg-card text-card-foreground flex shrink-0",
        orientation === "vertical"
          ? "h-full w-[4.5rem] flex-col gap-1 overflow-y-auto border-r px-1.5 py-2"
          : [
              "w-full border-t px-1 py-1",
              "md:h-full md:w-[4.5rem] md:flex-col md:gap-1 md:overflow-y-auto md:border-t-0 md:border-r md:px-1.5 md:py-2",
            ],
        className,
      )}
      {...props}
    />
  ),
);
Root.displayName = "NavRail";

export interface NavRailItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  icon: ElementType;
  /** The place on screen now. */
  active?: boolean;
  /** How many things wait there. 0 shows nothing. */
  count?: number;
  /** The count in words, for screen readers. Without it they hear the number. */
  countLabel?: string;
  /** The name of the place: one short word or two. */
  children: ReactNode;
}

const Item = forwardRef<HTMLButtonElement, NavRailItemProps>(
  ({ className, icon: Icon, active = false, count = 0, countLabel, children, ...props }, ref) => (
    <button
      data-slot="nav-rail-item"
      ref={ref}
      type="button"
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-md px-0.5 py-1.5",
        "group-data-[orientation=responsive]/rail:max-md:flex-1",
        "duration-base ease-out-soft transition-colors",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
        "disabled:pointer-events-none disabled:opacity-50",
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
      {...props}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      <span className="w-full truncate text-center text-[0.6875rem] leading-tight font-medium">
        {children}
      </span>
      {count > 0 ? (
        <span className="bg-primary text-primary-foreground absolute top-0.5 left-1/2 ml-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[0.625rem] leading-none font-semibold">
          <span aria-hidden="true">{count > 99 ? "99+" : count}</span>
          <span className="sr-only">, {countLabel ?? count}</span>
        </span>
      ) : null}
    </button>
  ),
);
Item.displayName = "NavRail.Item";

/** Pushes what comes after it to the end of the column. A bar along the bottom has no room for it. */
const Spacer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      data-slot="nav-rail-spacer"
      ref={ref}
      aria-hidden="true"
      className={cn("flex-1 group-data-[orientation=responsive]/rail:max-md:hidden", className)}
      {...props}
    />
  ),
);
Spacer.displayName = "NavRail.Spacer";

const NavRail = /*#__PURE__*/ Object.assign(Root, { Item, Spacer });

export { NavRail };
