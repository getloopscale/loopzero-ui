import * as ToastPrimitive from "@radix-ui/react-toast";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import type { ComponentPropsWithoutRef, ElementRef, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * Toast — transient notification built on Radix Toast.
 *
 * Composition: app mounts <Toaster /> once. Components call `toast(...)` via
 * the `useToast()` hook (see toaster.tsx). The look is theme-aware: status
 * icon coloured by --primary/--success/--warning/--destructive; the body
 * card uses --popover surface.
 *
 * Variants:
 *   - default (neutral)
 *   - info (primary tint)
 *   - success (deploy ok, action completed)
 *   - warning (queued, permission requested)
 *   - destructive (failed, fatal)
 */

const toastVariants = cva(
  [
    "group pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-lg border pr-10 shadow-md",
    "data-[state=open]:slide-in-from-top-full data-[state=open]:fade-in-0 data-[state=open]:animate-in",
    "data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=closed]:animate-out",
    "data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)]",
    "focus-visible:ring-ring [overflow-wrap:anywhere] focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
    "data-[swipe=end]:animate-out data-[swipe=cancel]:transition-[transform_var(--duration-base)] data-[swipe=move]:transition-none",
  ],
  {
    variants: {
      variant: {
        default: "border-border/40 bg-popover text-popover-foreground",
        info: "border-primary/40 bg-popover text-popover-foreground",
        success: "border-success/40 bg-popover text-popover-foreground",
        warning: "border-warning/40 bg-popover text-popover-foreground",
        destructive: "border-destructive/50 bg-popover text-popover-foreground",
      },
      size: {
        sm: "text-body-sm p-3",
        md: "text-body-md p-4",
        lg: "text-body-lg p-5",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

const iconForVariant: Record<NonNullable<ToastVariant>, ReactNode> = {
  default: <Info className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />,
  info: <Info className="text-primary size-4 shrink-0" aria-hidden="true" />,
  success: <CheckCircle2 className="text-success size-4 shrink-0" aria-hidden="true" />,
  warning: <TriangleAlert className="text-warning size-4 shrink-0" aria-hidden="true" />,
  destructive: <AlertCircle className="text-destructive size-4 shrink-0" aria-hidden="true" />,
};

type ToastVariant = NonNullable<VariantProps<typeof toastVariants>["variant"]>;

interface ToastProps
  extends ComponentPropsWithoutRef<typeof ToastPrimitive.Root>,
    VariantProps<typeof toastVariants> {}

const ToastRoot = forwardRef<ElementRef<typeof ToastPrimitive.Root>, ToastProps>(
  ({ className, variant = "default", size, children, ...props }, ref) => (
    <ToastPrimitive.Root
      data-slot="toast"
      data-variant={variant}
      data-size={size}
      ref={ref}
      className={cn(toastVariants({ variant, size }), className)}
      {...props}
    >
      <span aria-hidden="true">{iconForVariant[variant as ToastVariant]}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </ToastPrimitive.Root>
  ),
);
ToastRoot.displayName = "Toast";

const ToastTitle = forwardRef<
  ElementRef<typeof ToastPrimitive.Title>,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Title
    data-slot="toast-title"
    ref={ref}
    className={cn("text-body-sm text-foreground font-medium", className)}
    {...props}
  />
));
ToastTitle.displayName = "Toast.Title";

const ToastDescription = forwardRef<
  ElementRef<typeof ToastPrimitive.Description>,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Description
    data-slot="toast-description"
    ref={ref}
    className={cn("text-body-sm text-muted-foreground mt-0.5", className)}
    {...props}
  />
));
ToastDescription.displayName = "Toast.Description";

const ToastClose = forwardRef<
  ElementRef<typeof ToastPrimitive.Close>,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Close>
>(({ className, ...props }, ref) => {
  const t = useLabels();
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      ref={ref}
      className={cn(
        "text-muted-foreground absolute top-2 right-2 grid size-6 place-items-center rounded-md opacity-70 transition-opacity hover:opacity-100",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
        className,
      )}
      toast-close=""
      {...props}
    >
      <X aria-hidden="true" className="size-3.5" />
      <span className="sr-only">{t("toast.close")}</span>
    </ToastPrimitive.Close>
  );
});
ToastClose.displayName = "Toast.Close";

const ToastAction = forwardRef<
  ElementRef<typeof ToastPrimitive.Action>,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Action
    data-slot="toast-action"
    ref={ref}
    className={cn(
      "border-border/60 bg-card text-foreground text-label mt-2 inline-flex h-7 items-center rounded-md border px-2 font-sans",
      "hover:bg-muted focus-visible:ring-ring transition-colors focus-visible:ring-2 focus-visible:outline-none",
      className,
    )}
    {...props}
  />
));
ToastAction.displayName = "Toast.Action";

const Toast = /*#__PURE__*/ Object.assign(ToastRoot, {
  Title: ToastTitle,
  Description: ToastDescription,
  Close: ToastClose,
  Action: ToastAction,
  Provider: ToastPrimitive.Provider,
  Viewport: ToastPrimitive.Viewport,
});

export { Toast, type ToastVariant, toastVariants };
