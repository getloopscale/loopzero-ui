import { cva, type VariantProps } from "class-variance-authority";
import type { TextareaHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/**
 * Textarea — multi-line input mirror of Input.
 *
 * Matches Input visuals (focus ring, border, --card bg, `aria-invalid`).
 * The `size` prop accepts `"sm" | "md" | "lg"`. Default `md` preserves the
 * 80px (5rem) min-height + body-md text from before this prop existed.
 *
 * Note: `TextareaHTMLAttributes<HTMLTextAreaElement>` does NOT declare a
 * native `size` attribute (textareas use `rows` / `cols`), so no Omit is
 * needed — contrast with `<Input>` which had EC-1 collision.
 */
const textareaVariants = cva(
  [
    "border-muted-foreground/75 bg-card flex w-full min-w-0 resize-y rounded-lg border",
    "text-foreground placeholder:text-muted-foreground",
    "duration-base ease-out-soft transition-[box-shadow,border-color]",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    "focus-visible:border-primary",
    "aria-[invalid=true]:border-destructive",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      size: {
        sm: "text-body-sm min-h-[64px] px-2.5 py-1.5",
        // md: text scale + padding tighten to body-sm per FAANG density.
        // min-h stays 96px because multiline has its own height rationale.
        md: "text-body-sm min-h-[6rem] px-[var(--loopscale-control-px,0.75rem)] py-1.5",
        lg: "text-body-md min-h-[128px] px-4 py-2.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProps<typeof textareaVariants> {}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 3, size, ...props }, ref) => (
    <textarea
      data-slot="textarea"
      data-size={size}
      ref={ref}
      rows={rows}
      className={cn(textareaVariants({ size }), className)}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

export { Textarea, textareaVariants };
