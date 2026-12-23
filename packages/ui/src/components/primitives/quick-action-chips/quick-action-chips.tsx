import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { IconComponent } from "../../../lib/types.js";

export interface QuickAction {
  id: string;
  label: ReactNode;
  /** Icon component (e.g. from lucide-react). */
  icon?: IconComponent;
  /** When true, the chip is highlighted as the suggested next action. */
  primary?: boolean;
}

/**
 * How the actions are drawn.
 *
 * - `chips`: a centred, wrapping row of pill buttons.
 * - `list`: a vertical list of full-width rows, an icon and one line of text each.
 */
export type QuickActionChipsVariant = "chips" | "list";

interface QuickActionChipsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  actions: QuickAction[];
  onSelect?: (id: string) => void;
  /** Visual variant. Defaults to `"chips"`. */
  variant?: QuickActionChipsVariant;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * QuickActionChips — row of intent chips below a hero composer.
 *
 * Used in Chat Home ("Escrever / Aprender / Código / Assuntos pessoais")
 * and the Files panel. `variant="list"` draws the same actions as a list of
 * quiet rows, for suggestions under a composer on an empty chat.
 */
const QuickActionChips = forwardRef<HTMLDivElement, QuickActionChipsProps>(
  ({ className, actions, onSelect, variant = "chips", ...props }, ref) => {
    if (variant === "list") {
      return (
        <div
          data-slot="quick-action-chips"
          data-variant="list"
          ref={ref}
          className={className}
          {...props}
        >
          <ul className="space-y-1">
            {actions.map((a) => {
              const Icon = a.icon;
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => onSelect?.(a.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-[15px]",
                      "hover:bg-muted/60 hover:text-foreground transition-colors",
                      focusRing,
                      a.primary ? "text-foreground" : "text-foreground/65",
                    )}
                  >
                    {Icon ? <Icon className="size-[18px] shrink-0" aria-hidden /> : null}
                    <span className="min-w-0 [overflow-wrap:anywhere]">{a.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      );
    }

    return (
      <div
        data-slot="quick-action-chips"
        data-variant="chips"
        ref={ref}
        className={cn("flex flex-wrap items-center justify-center gap-2", className)}
        {...props}
      >
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => onSelect?.(a.id)}
              className={cn(
                "inline-flex min-h-[var(--loopscale-control-h,2.25rem)] max-w-full items-center gap-2 rounded-full border px-4 py-1.5 text-left",
                "text-body-sm font-sans font-medium",
                "duration-base ease-out-soft transition-[box-shadow,background-color,border-color,color]",
                focusRing,
                a.primary
                  ? "bg-primary text-primary-foreground hover:shadow-glow border-transparent"
                  : "border-border/60 bg-card text-foreground hover:border-primary/40 hover:bg-muted",
              )}
            >
              {Icon ? <Icon className="size-4 shrink-0" aria-hidden /> : null}
              <span className="min-w-0 [overflow-wrap:anywhere]">{a.label}</span>
            </button>
          );
        })}
      </div>
    );
  },
);
QuickActionChips.displayName = "QuickActionChips";

export { QuickActionChips };
