import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/**
 * Badge — small status / tag indicator.
 *
 * Variants:
 *   - default     muted surface, hairline border
 *   - primary     brand-colored outline and text
 *   - accent      lime fill with ink text (pro / beta / new)
 *   - success     deploy succeeded
 *   - warning     attention needed
 *   - destructive failed
 *   - outline     transparent, just border
 *
 * State variants sit on the card surface and carry the state in the border and the text. A tint of
 * the state color behind the text took the light success label below 4.5:1.
 *
 * Status dots are inlined via `<Badge.Dot />` for things like "Building…",
 * "Running", "Failed" rows in deployment lists.
 */
const badgeVariants = cva(
  [
    "inline-flex max-w-full items-center gap-1.5 overflow-clip rounded-full border whitespace-nowrap",
    "font-mono",
    "transition-colors",
  ],
  {
    variants: {
      variant: {
        default: "border-border bg-muted text-muted-foreground",
        primary: "border-primary/40 bg-card text-primary",
        accent: "border-accent bg-accent text-accent-foreground",
        success: "border-success/40 bg-card text-success",
        warning: "border-warning/40 bg-card text-warning",
        destructive: "border-destructive/40 bg-card text-destructive",
        outline: "border-border text-foreground bg-transparent",
      },
      size: {
        sm: "text-label-caps px-2 py-0.5 tracking-normal",
        md: "text-label-caps px-2.5 py-0.5 tracking-normal",
        lg: "text-body-md px-3 py-1",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, ...props }, ref) => (
    <span
      // A badge never grows past its container, so the full text of a very long one stays readable.
      title={typeof props.children === "string" ? props.children : undefined}
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      ref={ref}
      className={cn(
        badgeVariants({ variant, size }),
        // An ellipsis needs a block; a flex box cuts the text without one.
        typeof props.children === "string" && "inline-block text-ellipsis",
        className,
      )}
      {...props}
    />
  ),
);
Badge.displayName = "Badge";

interface BadgeDotProps extends HTMLAttributes<HTMLSpanElement> {
  pulse?: boolean;
  tone?: "primary" | "accent" | "success" | "warning" | "destructive" | "muted";
}

const toneClass: Record<NonNullable<BadgeDotProps["tone"]>, string> = {
  primary: "bg-primary",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground",
};

const Dot = forwardRef<HTMLSpanElement, BadgeDotProps>(
  ({ className, pulse = false, tone = "success", ...props }, ref) => (
    <span
      data-slot="badge-dot"
      ref={ref}
      aria-hidden="true"
      className={cn(
        "inline-block size-1.5 rounded-full",
        toneClass[tone],
        pulse && "animate-pulse",
        className,
      )}
      {...props}
    />
  ),
);
Dot.displayName = "Badge.Dot";

const BadgeWithDot = Badge as typeof Badge & { Dot: typeof Dot };
BadgeWithDot.Dot = Dot;

export { BadgeWithDot as Badge, badgeVariants };
