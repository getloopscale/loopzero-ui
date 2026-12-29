import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/**
 * Button — primitive action element.
 *
 * Variants:
 *   - primary    the default action, in the theme's `action` color (ink on paper or bone on ink in LoopScale)
 *   - secondary  surface with hairline border
 *   - accent     lime fill: the one highlighted action on a screen
 *   - ghost      transparent, hover lifts surface
 *   - link       text-only, brand color, underline on hover
 *   - destructive  for irreversible actions
 *
 * Sizes: sm (32px) · md (32 to 40px with the density, default) · lg (44px) · icon (square, as md)
 *
 * The label stays on one line. For a sentence, pass `className="h-auto whitespace-normal py-2"`.
 *
 * `asChild` swaps the root for the consumer's element (Radix Slot pattern).
 */
const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 rounded-md whitespace-nowrap",
    "font-sans font-medium tracking-tight",
    "duration-base ease-out-soft transition-[box-shadow,background-color,color,transform]",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    // Tailwind v4 dropped the `button { cursor: pointer }` preflight rule
    // (https://tailwindcss.com/docs/upgrade-guide#default-button-cursor) so
    // every <button> now shows the default arrow cursor. Restore the
    // "clickable hand" explicitly for the Button primitive; the
    // `disabled:pointer-events-none` rule below short-circuits cursor
    // application for disabled state (no events → cursor is moot).
    // `aria-disabled:cursor-default` is a belt-and-suspenders override
    // for paths where pointer-events still flow.
    "cursor-pointer disabled:cursor-default aria-disabled:cursor-default",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-action text-action-foreground",
          "hover:bg-action/90",
          "active:bg-action/80 active:scale-[0.98]",
        ],
        secondary: [
          "border-border bg-secondary text-secondary-foreground border",
          "hover:bg-muted",
          "active:scale-[0.98]",
        ],
        accent: ["bg-accent text-accent-foreground", "hover:bg-accent-deep", "active:scale-[0.98]"],
        ghost: [
          "text-foreground bg-transparent",
          "hover:bg-muted",
          "active:bg-secondary active:scale-[0.98]",
        ],
        link: [
          "text-primary bg-transparent underline-offset-4",
          "hover:text-primary-deep hover:underline",
          "h-auto p-0",
        ],
        destructive: [
          "bg-destructive text-destructive-foreground",
          "hover:bg-destructive/90",
          "active:scale-[0.98]",
        ],
      },
      size: {
        sm: "text-body-sm h-8 px-3",
        // md: tier adjustable via density (CSS var on :root). See D3 ADR of
        // faang-density-tightening plan. Default `comfortable` density makes
        // this 36px (--loopscale-control-h: 2.25rem). sm and lg stay hardcoded.
        md: "text-body-sm h-[var(--loopscale-control-h,2rem)] px-[var(--loopscale-control-px,0.75rem)]",
        lg: "text-body-md h-11 px-4",
        icon: "h-[var(--loopscale-control-h,2rem)] w-[var(--loopscale-control-h,2rem)] p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        data-slot="button"
        data-variant={variant}
        data-size={size}
        ref={ref}
        type={asChild ? undefined : (type ?? "button")}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
