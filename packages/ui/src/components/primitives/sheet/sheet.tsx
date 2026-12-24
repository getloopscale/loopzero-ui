import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type { ComponentPropsWithoutRef, ElementRef, HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { LabelText } from "../../../lib/i18n/label-text.client.js";
import { ModalContent } from "../../../lib/modal-content.client.js";

/**
 * Sheet — slide-in side panel built on Radix Dialog.
 *
 * Same Radix primitive as Dialog, but Content slides from an edge instead of
 * fading from center. Used for: workspace overlays (Memory, Observability,
 * Sub-agents), Settings, contextual filters.
 *
 * Composition:
 *   <Sheet>
 *     <Sheet.Trigger>Open</Sheet.Trigger>
 *     <Sheet.Content side="right">
 *       <Sheet.Header>
 *         <Sheet.Title>Memory</Sheet.Title>
 *         <Sheet.Description>Episodes and wiki pages</Sheet.Description>
 *       </Sheet.Header>
 *       <Sheet.Body>…</Sheet.Body>
 *       <Sheet.Footer>…</Sheet.Footer>
 *     </Sheet.Content>
 *   </Sheet>
 */

const Overlay = forwardRef<
  ElementRef<typeof DialogPrimitive.Overlay>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    data-slot="sheet-overlay"
    ref={ref}
    className={cn(
      "bg-background/80 fixed inset-0 z-50",
      "data-[state=open]:fade-in-0 data-[state=open]:animate-in",
      "data-[state=closed]:fade-out-0 data-[state=closed]:animate-out",
      className,
    )}
    {...props}
  />
));
Overlay.displayName = "Sheet.Overlay";

const sheetVariants = cva(
  [
    "border-border/40 bg-card text-card-foreground fixed z-50 flex flex-col gap-3 [overflow-wrap:anywhere] shadow-lg",
    "duration-base ease-out-soft transition",
    "data-[state=closed]:animate-out data-[state=open]:animate-in",
  ],
  {
    variants: {
      side: {
        right:
          "data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right inset-y-0 right-0 h-full w-3/4 max-w-md border-l",
        left: "data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left inset-y-0 left-0 h-full w-3/4 max-w-md border-r",
        top: "data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top inset-x-0 top-0 h-auto max-h-[80vh] border-b",
        bottom:
          "data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom inset-x-0 bottom-0 h-auto max-h-[80vh] border-t",
      },
    },
    defaultVariants: { side: "right" },
  },
);

interface ContentProps
  extends ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof sheetVariants> {
  hideCloseButton?: boolean;
  /** The name a screen reader gives the corner close button. @default "Close" */
  closeLabel?: string;
}

const Content = forwardRef<ElementRef<typeof DialogPrimitive.Content>, ContentProps>(
  ({ className, children, hideCloseButton, closeLabel, side = "right", ...props }, ref) => (
    <DialogPrimitive.Portal>
      <Overlay />
      <ModalContent
        data-slot="sheet-content"
        ref={ref}
        className={cn(sheetVariants({ side }), className)}
        {...props}
      >
        {children}
        {!hideCloseButton ? (
          <DialogPrimitive.Close
            className={cn(
              "absolute top-4 right-4 rounded-md p-1 opacity-70",
              "transition-opacity hover:opacity-100",
              "focus-visible:ring-ring focus-visible:ring-offset-card focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
              "disabled:pointer-events-none",
            )}
          >
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">{closeLabel ?? <LabelText id="sheet.close" />}</span>
          </DialogPrimitive.Close>
        ) : null}
      </ModalContent>
    </DialogPrimitive.Portal>
  ),
);
Content.displayName = "Sheet.Content";

const Header = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "border-border/40 flex flex-col gap-1.5 border-b py-5 pr-12 pl-6 text-left",
      className,
    )}
    {...props}
  />
);
Header.displayName = "Sheet.Header";

const Body = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("text-body-md min-h-0 flex-1 overflow-y-auto px-6 py-4", className)}
    {...props}
  />
);
Body.displayName = "Sheet.Body";

const Footer = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "border-border/40 flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end",
      className,
    )}
    {...props}
  />
);
Footer.displayName = "Sheet.Footer";

const Title = forwardRef<
  ElementRef<typeof DialogPrimitive.Title>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    data-slot="sheet-title"
    ref={ref}
    className={cn("font-display text-foreground text-title-lg tracking-tight", className)}
    {...props}
  />
));
Title.displayName = "Sheet.Title";

const Description = forwardRef<
  ElementRef<typeof DialogPrimitive.Description>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    data-slot="sheet-description"
    ref={ref}
    className={cn("text-body-sm text-muted-foreground", className)}
    {...props}
  />
));
Description.displayName = "Sheet.Description";

/**
 * Own Root wrapper (NOT `DialogPrimitive.Root` itself). Sheet and Dialog share the
 * same Radix `DialogPrimitive.Root`; assigning compound members onto that shared
 * object made `Sheet.Content` (lateral) clobber `Dialog.Content` (centered), so a
 * `<Dialog.Content>` rendered as a drawer. Wrapping Root in a passthrough gives Sheet
 * its own object — the two compounds no longer collide. Radix context still flows via
 * children passthrough (shadcn pattern).
 */
const Root = (props: ComponentPropsWithoutRef<typeof DialogPrimitive.Root>) => (
  <DialogPrimitive.Root {...props} />
);
Root.displayName = "Sheet";

const Sheet = /*#__PURE__*/ Object.assign(Root, {
  Trigger: DialogPrimitive.Trigger,
  Close: DialogPrimitive.Close,
  Content,
  Overlay,
  Header,
  Body,
  Footer,
  Title,
  Description,
});

export { Sheet, sheetVariants };
