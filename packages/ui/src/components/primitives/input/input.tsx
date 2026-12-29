import { cva, type VariantProps } from "class-variance-authority";
import type { InputHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

const inputVariants = cva(
  [
    "border-muted-foreground/35 bg-card flex w-full min-w-0 rounded-md border",
    "text-foreground placeholder:text-muted-foreground",
    "duration-base ease-out-soft transition-[box-shadow,border-color]",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    "focus-visible:border-primary",
    "aria-[invalid=true]:border-destructive",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "file:text-body-sm file:border-0 file:bg-transparent file:font-medium",
  ],
  {
    variants: {
      size: {
        sm: "text-body-sm h-8 px-2.5 py-1",
        // md: density-tunable via CSS var. Comfortable (default) = 36px.
        md: "text-body-sm h-[var(--loopscale-control-h,2rem)] px-[var(--loopscale-control-px,0.75rem)] py-1.5",
        lg: "text-body-md h-11 px-4 py-2.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * Input — text input primitive.
 *
 * Specifics:
 *   - height 32px at the default density, matching Button md.
 *   - the border is a quiet mix of --muted-foreground, close to 2:1 on a dark card; the focus ring is the strong edge.
 *   - `aria-invalid` turns the border to --destructive.
 *   - rounded-md (7px) — matches buttons (compact Builder identity, 2026-07-16).
 *   - focus uses the brand-colored ring (--ring).
 *   - placeholder uses --muted-foreground.
 *
 * The `size` prop accepts `"sm" | "md" | "lg"`. It overrides the native HTML `size` attribute (text-input columns) —
 * use `{...{ size: 20 } as any}` if you genuinely need the HTML attribute,
 * which is exceedingly rare.
 */
export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", size, ...props }, ref) => (
    <input
      data-slot="input"
      data-size={size}
      ref={ref}
      type={type}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input, inputVariants };
