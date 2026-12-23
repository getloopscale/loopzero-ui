import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/**
 * Switch — built on Radix Switch. Used for binary toggles (autoaccept,
 * dark mode preview, feature flags).
 *
 * Off is an outlined track with a gray thumb, on is a track filled with
 * --primary, so the state reads from the shape as well as the color.
 *
 * The `size` prop accepts `"sm" | "md" | "lg"`. Default `md` preserves the
 * 20×36 track from before this prop existed.
 */
const switchVariants = cva(
  [
    "peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full border",
    "duration-base ease-out-soft transition-[background-color,box-shadow]",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
    "data-[state=unchecked]:border-muted-foreground/75 data-[state=unchecked]:bg-card",
    // The track keeps its height, the area that takes the click is 24px tall in every size.
    "before:absolute before:inset-x-0 before:content-['']",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      size: {
        sm: "h-4 w-7 before:inset-y-[-5px]",
        md: "h-5 w-9 before:inset-y-[-3px]",
        lg: "h-6 w-11 before:inset-y-[-1px]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const thumbClassBySize: Record<NonNullable<VariantProps<typeof switchVariants>["size"]>, string> = {
  sm: "size-3 data-[state=checked]:translate-x-3 data-[state=unchecked]:translate-x-0.5",
  md: "size-4 data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0.5",
  lg: "size-5 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0.5",
};

interface SwitchProps
  extends ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>,
    VariantProps<typeof switchVariants> {}

const Switch = forwardRef<ElementRef<typeof SwitchPrimitive.Root>, SwitchProps>(
  ({ className, size, ...props }, ref) => (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      ref={ref}
      className={cn(switchVariants({ size }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block rounded-full shadow-sm",
          "data-[state=checked]:bg-card data-[state=unchecked]:bg-muted-foreground",
          "duration-base ease-out-soft transition-[transform,background-color]",
          thumbClassBySize[size ?? "md"],
        )}
      />
    </SwitchPrimitive.Root>
  ),
);
Switch.displayName = "Switch";

export { Switch, switchVariants };
