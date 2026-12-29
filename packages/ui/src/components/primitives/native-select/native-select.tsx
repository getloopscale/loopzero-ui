import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

const nativeSelectVariants = cva(
  [
    "border-muted-foreground/35 bg-card w-full min-w-0 cursor-pointer appearance-none truncate rounded-md border",
    "text-foreground",
    "duration-base ease-out-soft transition-[box-shadow,border-color]",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    "focus-visible:border-primary",
    "aria-[invalid=true]:border-destructive",
    "disabled:cursor-not-allowed disabled:opacity-50",
    // The list takes these colors where the browser draws it with the page's.
    "[&>optgroup]:bg-card [&>optgroup]:text-foreground [&_option]:bg-card [&_option]:text-foreground",
  ],
  {
    variants: {
      size: {
        sm: "text-body-sm h-8 py-1 pr-8 pl-2.5",
        md: "text-body-sm h-[var(--loopscale-control-h,2rem)] py-1.5 pr-9 pl-[var(--loopscale-control-px,0.75rem)]",
        lg: "text-body-md h-11 py-2.5 pr-10 pl-4",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface NativeSelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "multiple">,
    VariantProps<typeof nativeSelectVariants> {}

/**
 * NativeSelect: the browser's own `<select>`, drawn like `Input`.
 *
 * Takes `<option>` children and posts with a form, and a phone opens its own picker. Choose `Select`
 * when an option needs more than text.
 *
 * It fills its container. `className` goes on the wrapper that also holds the arrow, so give it a
 * width there: `className="w-auto"` or `className="max-w-48"`. The ref and every other prop go on the
 * `<select>`.
 */
const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ className, size, children, ...props }, ref) => (
    <span
      data-slot="native-select"
      className={cn("relative inline-flex w-full min-w-0 items-center", className)}
    >
      <select
        data-slot="native-select-control"
        data-size={size}
        ref={ref}
        className={nativeSelectVariants({ size })}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="text-muted-foreground pointer-events-none absolute right-2.5 size-4"
        aria-hidden="true"
      />
    </span>
  ),
);
NativeSelect.displayName = "NativeSelect";

export { NativeSelect };
