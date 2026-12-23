import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Minus } from "lucide-react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/**
 * Checkbox — built on Radix Checkbox.
 *
 * Supports tri-state via `checked="indeterminate"`. Brand-colored fill when on,
 * border-only when off. Themed via tokens (--primary, --background).
 *
 * The `size` prop accepts `"sm" | "md" | "lg"`. Default `md` preserves the
 * 16px box from before this prop existed. Every size takes clicks on at least
 * 24x24px through an invisible expanded hit area (WCAG 2.5.8).
 */
const checkboxVariants = cva(
  [
    "peer group/checkbox border-muted-foreground/75 bg-card relative shrink-0 rounded-sm border",
    "duration-base ease-out-soft transition-[background-color,border-color,box-shadow]",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
    "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
    // The box stays small, the area that takes the click is 24x24 in every size.
    "before:absolute before:content-['']",
    "aria-[invalid=true]:border-destructive",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      size: {
        sm: "size-3.5 before:inset-[-6px]",
        md: "size-4 before:inset-[-5px]",
        lg: "size-5 before:inset-[-3px]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const iconClassBySize: Record<
  NonNullable<VariantProps<typeof checkboxVariants>["size"]>,
  string
> = {
  sm: "size-2.5",
  md: "size-3.5",
  lg: "size-3.5",
};

interface CheckboxProps
  extends ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
    VariantProps<typeof checkboxVariants> {}

const Checkbox = forwardRef<ElementRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(
  ({ className, size, ...props }, ref) => {
    const iconClass = iconClassBySize[size ?? "md"];
    return (
      <CheckboxPrimitive.Root
        data-slot="checkbox"
        data-size={size}
        ref={ref}
        className={cn(checkboxVariants({ size }), className)}
        {...props}
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
          {/* Radix owns the state when the box is uncontrolled, so its data attribute picks the icon. */}
          <Minus
            className={cn(iconClass, "hidden group-data-[state=indeterminate]/checkbox:block")}
            aria-hidden="true"
            strokeWidth={3}
          />
          <Check
            className={cn(iconClass, "group-data-[state=indeterminate]/checkbox:hidden")}
            aria-hidden="true"
            strokeWidth={3}
          />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    );
  },
);
Checkbox.displayName = "Checkbox";

export { Checkbox, checkboxVariants };
