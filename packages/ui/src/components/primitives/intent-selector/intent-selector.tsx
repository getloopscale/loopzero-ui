import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Pencil } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { IconComponent } from "../../../lib/types.js";

export interface IntentOption {
  id: string;
  label: string;
  /** Optional one-liner shown below the label in the menu. */
  description?: string;
  /** Optional icon — defaults to a pencil for the trigger if none. */
  icon?: IconComponent;
  /**
   * Optional class override for the icon chip in `tiles` layout (e.g. a distinct
   * hue per build-intent). Defaults to `bg-primary/15 text-primary`.
   */
  tileClassName?: string;
}

interface IntentSelectorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  value: string;
  options: IntentOption[];
  onChange?: (id: string) => void;
  /**
   * `menu` (default) — a pill trigger + Radix dropdown of options.
   * `tiles` — a responsive grid of tile buttons (icon chip + label), for a "what should we
   * build?" intent picker. Reproduces a coding agent's build-intent tiles.
   */
  layout?: "menu" | "tiles";
}

/**
 * IntentSelector — chip dropdown for picking the agent's intent for the next
 * turn (e.g. edit / plan / review). Mirrors ModelSelector: pill trigger +
 * Radix DropdownMenu of options with description and a check on the active.
 */
const IntentSelector = forwardRef<HTMLButtonElement, IntentSelectorProps>(
  ({ className, value, options, onChange, layout = "menu", ...props }, ref) => {
    const current = options.find((o) => o.id === value) ?? options[0];
    const Icon = current?.icon ?? Pencil;

    if (layout === "tiles") {
      return (
        <div
          data-slot="intent-selector"
          data-layout="tiles"
          className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", className)}
        >
          {options.map((opt) => {
            const OptIcon = opt.icon ?? Pencil;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange?.(opt.id)}
                aria-pressed={opt.id === value}
                className={cn(
                  "border-border/40 bg-card/60 flex min-h-24 flex-col justify-between rounded-xl border p-3 text-left",
                  "hover:border-primary/40 transition-colors",
                  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                  opt.id === value && "border-primary/50",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-lg",
                    opt.tileClassName ?? "bg-primary/15 text-primary",
                  )}
                >
                  <OptIcon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-foreground mt-3 text-xs leading-snug font-medium">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="intent-selector"
            ref={ref}
            type="button"
            className={cn(
              "border-border/60 bg-card inline-flex h-8 items-center gap-2 rounded-full border px-3",
              "text-body-sm text-foreground font-sans font-medium",
              "duration-base ease-out-soft transition-colors",
              "hover:bg-muted",
              "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
              className,
            )}
            {...props}
          >
            <Icon className="text-primary size-3.5" aria-hidden="true" />
            {current?.label ?? "Select intent"}
            <ChevronDown className="text-muted-foreground size-3" aria-hidden="true" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            align="start"
            className={cn(
              "bg-popover text-popover-foreground z-50 min-w-[16rem] overflow-hidden rounded-lg border p-1 shadow-md",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            {options.map((opt) => {
              const OptIcon = opt.icon ?? Pencil;
              return (
                <DropdownMenu.Item
                  key={opt.id}
                  onSelect={() => onChange?.(opt.id)}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-md px-2 py-2",
                    "text-body-sm",
                    "focus:bg-muted focus:outline-none",
                    "data-[highlighted]:bg-muted",
                  )}
                >
                  <OptIcon className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span className="flex flex-1 flex-col">
                    <span className="font-medium">{opt.label}</span>
                    {opt.description ? (
                      <span className="text-label text-muted-foreground">{opt.description}</span>
                    ) : null}
                  </span>
                  {opt.id === value ? (
                    <Check className="text-primary mt-0.5 size-3.5 shrink-0" />
                  ) : null}
                </DropdownMenu.Item>
              );
            })}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );
  },
);
IntentSelector.displayName = "IntentSelector";

export { IntentSelector };
