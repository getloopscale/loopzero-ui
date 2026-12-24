"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { type ComponentPropsWithoutRef, type ElementRef, forwardRef, useRef } from "react";

/**
 * The content of a modal, which gives the focus back to what had it before the modal opened.
 *
 * Radix returns the focus to its `Trigger` only. A modal opened by state has none, so the focus
 * fell to the page and a keyboard user started over from the top.
 */
export const ModalContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ onOpenAutoFocus, onCloseAutoFocus, ...props }, ref) => {
  const opener = useRef<Element | null>(null);
  return (
    <DialogPrimitive.Content
      ref={ref}
      onOpenAutoFocus={(event) => {
        opener.current = document.activeElement;
        onOpenAutoFocus?.(event);
      }}
      onCloseAutoFocus={(event) => {
        onCloseAutoFocus?.(event);
        const target = opener.current;
        if (event.defaultPrevented || !(target instanceof HTMLElement)) return;
        if (target === document.body || !target.isConnected) return;
        event.preventDefault();
        target.focus();
      }}
      {...props}
    />
  );
});
ModalContent.displayName = "ModalContent";
