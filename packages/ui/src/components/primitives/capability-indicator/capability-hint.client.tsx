"use client";

import { type ReactNode, useId, useState } from "react";
import { cn } from "../../../lib/cn.js";

export interface CapabilityHintProps {
  hint: ReactNode;
  className: string;
  children: ReactNode;
}

/** A capability chip that opens its longer description under the row, for touch and keyboard too. */
export function CapabilityHint({ hint, className, children }: CapabilityHintProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <li className="max-w-full">
        <button
          type="button"
          aria-expanded={open}
          aria-describedby={id}
          onClick={() => setOpen(!open)}
          className={cn(
            className,
            "focus-visible:ring-ring min-h-6 text-left focus-visible:ring-2 focus-visible:outline-none",
          )}
        >
          {children}
        </button>
      </li>
      <li id={id} hidden={!open} className="text-label text-muted-foreground order-last basis-full">
        {hint}
      </li>
    </>
  );
}
