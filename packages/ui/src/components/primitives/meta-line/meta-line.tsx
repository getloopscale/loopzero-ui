import { Fragment, forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../../../lib/cn.js";

export interface MetaLineProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The facts, in order. `null`, `undefined`, booleans and empty strings are left out. */
  items: ReactNode[];
}

/**
 * MetaLine: short facts about one thing on one line, separated by space.
 *
 * It is a `span`, so it fits in a paragraph, a button or a badge, and it takes the size and the
 * color of the text around it. A fact that does not fit moves to the next line whole.
 *
 * @example
 *   <p className="text-muted-foreground text-xs">
 *     <MetaLine items={[model, duration, failed && "Failed"]} />
 *   </p>
 */
const MetaLine = forwardRef<HTMLSpanElement, MetaLineProps>(
  ({ className, items, ...props }, ref) => {
    const shown = items.filter((item) => item != null && typeof item !== "boolean" && item !== "");
    return (
      <span
        data-slot="meta-line"
        ref={ref}
        className={cn("inline-flex max-w-full flex-wrap gap-x-3 gap-y-0.5", className)}
        {...props}
      >
        {shown.map((item, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a fact has no identity beyond its place
          <Fragment key={index}>
            {/* The space keeps the facts apart for a screen reader and in copied text. */}
            {index > 0 ? " " : null}
            <span className="min-w-0 [overflow-wrap:anywhere]">{item}</span>
          </Fragment>
        ))}
      </span>
    );
  },
);
MetaLine.displayName = "MetaLine";

export { MetaLine };
