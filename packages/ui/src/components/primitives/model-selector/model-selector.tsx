import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../../lib/cn.js";

export interface ModelOption {
  id: string;
  label: string;
  /** Optional vendor hint shown small below the label. */
  vendor?: string;
  /** Optional tag e.g. "default", "fast", "smart". */
  tag?: string;
}

/**
 * How the trigger is drawn.
 *
 * - `pill`: a bordered pill with a brand-color dot.
 * - `quiet`: the model name in small mono text with a chevron, for the action row of a compact
 *   composer.
 */
export type ModelSelectorVariant = "pill" | "quiet";

interface ModelSelectorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  value: string;
  options: ModelOption[];
  onChange?: (id: string) => void;
  /** Visual variant. Defaults to `"pill"`. */
  variant?: ModelSelectorVariant;
}

/**
 * ModelSelector — chip dropdown for picking the active LLM.
 *
 * Visual: pill with brand-color dot + label + chevron, or plain mono text with `variant="quiet"`.
 * Dropdown uses Radix Menu.
 */
const ModelSelector = forwardRef<HTMLButtonElement, ModelSelectorProps>(
  ({ className, value, options, onChange, variant = "pill", ...props }, ref) => {
    const current = options.find((o) => o.id === value) ?? options[0];
    const isQuiet = variant === "quiet";
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="model-selector"
            data-variant={variant}
            ref={ref}
            type="button"
            className={cn(
              "inline-flex items-center whitespace-nowrap transition-colors duration-base ease-out-soft",
              isQuiet
                ? "h-7 min-w-0 gap-1 rounded-md px-2 font-mono text-muted-foreground text-xs hover:bg-muted hover:text-foreground"
                : "h-8 gap-2 rounded-full border border-border/60 bg-card px-3 font-medium font-sans text-body-sm text-foreground hover:bg-muted",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              className,
            )}
            {...props}
          >
            {isQuiet ? null : (
              <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            )}
            <span className="min-w-0 truncate">{current?.label ?? "Select model"}</span>
            <ChevronDown
              className={cn("shrink-0", isQuiet ? "size-3.5" : "size-3 text-muted-foreground")}
              aria-hidden="true"
            />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            align="end"
            className={cn(
              "z-50 min-w-[14rem] overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-md",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            {options.map((opt) => (
              <DropdownMenu.Item
                key={opt.id}
                onSelect={() => onChange?.(opt.id)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-2",
                  "text-body-sm",
                  "focus:bg-muted focus:outline-none",
                  "data-[highlighted]:bg-muted",
                )}
              >
                <span className="flex flex-col">
                  <span className="font-medium">{opt.label}</span>
                  {opt.vendor ? (
                    <span className="font-mono text-label text-muted-foreground">{opt.vendor}</span>
                  ) : null}
                </span>
                <span className="flex items-center gap-2">
                  {opt.tag ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 font-mono text-accent-foreground text-label uppercase">
                      {opt.tag === "smart" ? <Sparkles className="size-3" /> : null}
                      {opt.tag}
                    </span>
                  ) : null}
                  {opt.id === value ? <Check className="size-3.5 text-primary" /> : null}
                </span>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );
  },
);
ModelSelector.displayName = "ModelSelector";

export { ModelSelector };
