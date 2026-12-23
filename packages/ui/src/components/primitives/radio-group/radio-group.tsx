import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Circle } from "lucide-react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

/**
 * RadioGroup — built on Radix RadioGroup.
 *
 * Composition:
 *   <RadioGroup value={v} onValueChange={setV}>
 *     <RadioGroup.Item value="a" id="a" />
 *     <Label htmlFor="a">Option A</Label>
 *   </RadioGroup>
 *
 * Group spaces items by 0.75rem vertically; switch to grid utilities if you
 * need horizontal/grid layouts.
 */

const RadioGroupRoot = forwardRef<
  ElementRef<typeof RadioGroupPrimitive.Root>,
  ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    data-slot="radio-group"
    ref={ref}
    className={cn("grid grid-cols-[minmax(0,1fr)] gap-3", className)}
    {...props}
  />
));
RadioGroupRoot.displayName = "RadioGroup";

const RadioGroupItem = forwardRef<
  ElementRef<typeof RadioGroupPrimitive.Item>,
  ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    data-slot="radio-group-item"
    ref={ref}
    className={cn(
      "border-muted-foreground/75 bg-card text-primary peer relative aspect-square size-4 shrink-0 rounded-full border",
      "duration-base ease-out-soft transition-[border-color,box-shadow]",
      "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
      "data-[state=checked]:border-primary",
      // The circle stays 16px, the area that takes the click is 24x24.
      "before:absolute before:inset-[-5px] before:content-['']",
      "aria-[invalid=true]:border-destructive",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  >
    <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
      <Circle className="fill-primary text-primary size-2" aria-hidden="true" />
    </RadioGroupPrimitive.Indicator>
  </RadioGroupPrimitive.Item>
));
RadioGroupItem.displayName = "RadioGroup.Item";

const RadioGroup = /*#__PURE__*/ Object.assign(RadioGroupRoot, {
  Item: RadioGroupItem,
});

export { RadioGroup };
