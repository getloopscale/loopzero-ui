import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { IconComponent } from "../../../lib/types.js";

// `children` Omitted (M87): EmptyState renders only its fixed slots (icon/title/description/action);
// passing children silently dropped them. Rejecting at the type level makes the #175 bug class a compile error.
interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** Icon shown above the title. */
  icon?: IconComponent;
  title: ReactNode;
  description?: ReactNode;
  /** Optional action slot (typically <Button>). */
  action?: ReactNode;
  /** Hint shown above the title (e.g. uppercase eyebrow). */
  eyebrow?: ReactNode;
  /** Bordered dashed surface (placeholder vibe). Default true. */
  dashed?: boolean;
}

/**
 * EmptyState — visual placeholder for empty lists / first-run screens.
 *
 * Composition: icon + eyebrow + title + description + action. All slots are
 * optional except title.
 */
const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    { className, icon: Icon, title, description, action, eyebrow, dashed = true, ...props },
    ref,
  ) => (
    <div
      data-slot="empty-state"
      ref={ref}
      className={cn(
        "border-border bg-card grid grid-cols-1 place-items-center gap-3 rounded-2xl border px-6 py-12 text-center [overflow-wrap:anywhere]",
        dashed ? "border-border/60 border-dashed" : "border-border/40",
        className,
      )}
      {...props}
    >
      {Icon ? (
        <span className="bg-muted text-muted-foreground grid size-12 place-items-center rounded-2xl">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      ) : null}
      {eyebrow ? (
        <p className="text-label-caps text-muted-foreground font-mono uppercase">{eyebrow}</p>
      ) : null}
      <h3 className="font-display text-foreground text-title-md">{title}</h3>
      {description ? (
        <p className="text-body-sm text-muted-foreground max-w-md">{description}</p>
      ) : null}
      {action ? <div className="mt-2 max-w-full">{action}</div> : null}
    </div>
  ),
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
