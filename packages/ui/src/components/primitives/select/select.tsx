import * as SelectPrimitive from "@radix-ui/react-select";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/**
 * Trigger size variant (theming-and-sizes plan T1.9).
 * Items inside Select.Content stay md-equivalent regardless — the floating
 * menu is isolated from the trigger context (documented decision).
 *
 * EC-2 guard: `<Select.Trigger>` is a Radix `<button>` — no SelectHTMLAttributes
 * conflict to Omit. Verified before implementation.
 */
const selectTriggerVariants = cva(
  [
    "border-muted-foreground/75 bg-card flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border text-left",
    "text-foreground placeholder:text-muted-foreground",
    "duration-base ease-out-soft transition-[border-color,box-shadow]",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    "focus-visible:border-primary",
    "data-[placeholder]:text-muted-foreground",
    "aria-[invalid=true]:border-destructive",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "[&>span]:line-clamp-1 [&>span]:min-w-0 [&>span]:break-all",
  ],
  {
    variants: {
      size: {
        sm: "text-body-sm h-8 px-2.5 py-1",
        md: "text-body-sm h-[var(--loopscale-control-h,2rem)] px-[var(--loopscale-control-px,0.75rem)] py-1.5",
        lg: "text-body-md h-11 px-4 py-2.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * Select — styled wrapper around Radix Select.
 *
 * Composition:
 *   <Select value={value} onValueChange={setValue}>
 *     <Select.Trigger>
 *       <Select.Value placeholder="Pick…" />
 *     </Select.Trigger>
 *     <Select.Content>
 *       <Select.Group>
 *         <Select.Label>Group</Select.Label>
 *         <Select.Item value="a">A</Select.Item>
 *       </Select.Group>
 *     </Select.Content>
 *   </Select>
 *
 * Trigger matches Input height and focus ring. Content uses popover
 * surface with check on the selected item.
 */

interface SelectTriggerProps
  extends ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>,
    VariantProps<typeof selectTriggerVariants> {}

const SelectTrigger = forwardRef<ElementRef<typeof SelectPrimitive.Trigger>, SelectTriggerProps>(
  ({ className, children, size, ...props }, ref) => (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      ref={ref}
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
    >
      {children}
      {/* The chevron itself, not wrapped in `SelectPrimitive.Icon asChild`: the shadcn CLI turns
          `asChild` into Base UI's `render` prop for Base UI styles, which Radix's Icon rejects.
          `Icon` adds only `aria-hidden`, which the svg sets itself, so the DOM is the same. */}
      <ChevronDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
    </SelectPrimitive.Trigger>
  ),
);
SelectTrigger.displayName = "Select.Trigger";

const SelectScrollUpButton = forwardRef<
  ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    data-slot="select-scroll-up-button"
    ref={ref}
    className={cn("flex cursor-default items-center justify-center py-1", className)}
    {...props}
  >
    <ChevronUp className="size-4" aria-hidden="true" />
  </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = "Select.ScrollUpButton";

const SelectScrollDownButton = forwardRef<
  ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    data-slot="select-scroll-down-button"
    ref={ref}
    className={cn("flex cursor-default items-center justify-center py-1", className)}
    {...props}
  >
    <ChevronDown className="size-4" aria-hidden="true" />
  </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName = "Select.ScrollDownButton";

const SelectContent = forwardRef<
  ElementRef<typeof SelectPrimitive.Content>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", collisionPadding = 8, ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      data-slot="select-content"
      ref={ref}
      position={position}
      collisionPadding={collisionPadding}
      className={cn(
        "bg-popover text-popover-foreground relative z-50 min-w-[12rem] overflow-hidden rounded-lg border shadow-md",
        "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
        "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
        "max-h-[var(--radix-select-content-available-height)] max-w-[var(--radix-select-content-available-width)]",
        position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
        className,
      )}
      {...props}
    >
      <SelectScrollUpButton />
      <SelectPrimitive.Viewport
        className={cn(
          "p-1",
          position === "popper" &&
            "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]",
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
      <SelectScrollDownButton />
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
SelectContent.displayName = "Select.Content";

const SelectLabel = forwardRef<
  ElementRef<typeof SelectPrimitive.Label>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    data-slot="select-label"
    ref={ref}
    className={cn(
      "text-label-caps text-muted-foreground px-2 py-1.5 font-mono tracking-wider uppercase",
      className,
    )}
    {...props}
  />
));
SelectLabel.displayName = "Select.Label";

const SelectItem = forwardRef<
  ElementRef<typeof SelectPrimitive.Item>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    data-slot="select-item"
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pr-2 pl-7 select-none",
      "text-body-sm outline-none",
      "focus:bg-muted focus:text-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-1.5 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className="text-primary size-3.5" aria-hidden="true" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <span className="min-w-0 [overflow-wrap:anywhere]">
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </span>
  </SelectPrimitive.Item>
));
SelectItem.displayName = "Select.Item";

const SelectSeparator = forwardRef<
  ElementRef<typeof SelectPrimitive.Separator>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    data-slot="select-separator"
    ref={ref}
    className={cn("bg-border/40 -mx-1 my-1 h-px", className)}
    {...props}
  />
));
SelectSeparator.displayName = "Select.Separator";

const Select = SelectPrimitive.Root as typeof SelectPrimitive.Root & {
  Trigger: typeof SelectTrigger;
  Value: typeof SelectPrimitive.Value;
  Content: typeof SelectContent;
  Group: typeof SelectPrimitive.Group;
  Label: typeof SelectLabel;
  Item: typeof SelectItem;
  Separator: typeof SelectSeparator;
};
Select.Trigger = SelectTrigger;
Select.Value = SelectPrimitive.Value;
Select.Content = SelectContent;
Select.Group = SelectPrimitive.Group;
Select.Label = SelectLabel;
Select.Item = SelectItem;
Select.Separator = SelectSeparator;

export { Select };
