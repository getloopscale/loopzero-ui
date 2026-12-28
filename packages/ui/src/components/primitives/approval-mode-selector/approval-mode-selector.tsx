"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Hand } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export type ApprovalMode = "ask" | "auto-edits" | "readonly";

interface ApprovalModeSelectorProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value"> {
  value: ApprovalMode;
  onChange: (value: ApprovalMode) => void;
}

const MODES = [
  { value: "ask", label: "approvalModeSelector.ask" },
  { value: "auto-edits", label: "approvalModeSelector.autoEdits" },
  { value: "readonly", label: "approvalModeSelector.readonly" },
] as const satisfies readonly { value: ApprovalMode; label: MessageKey }[];

/**
 * ApprovalModeSelector — the composer's inline approval-mode control for a coding agent:
 * a Hand-icon chip that toggles between "Ask for approval", "Auto-approve edits", and
 * "Read-only". Controlled: the caller owns `value` and handles `onChange`.
 */
const ApprovalModeSelector = forwardRef<HTMLButtonElement, ApprovalModeSelectorProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const t = useLabels();
    const current = t((MODES.find((m) => m.value === value) ?? MODES[0]).label);
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="approval-mode-selector"
            ref={ref}
            type="button"
            aria-label={t("approvalModeSelector.name", { mode: current })}
            className={cn(
              "inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-md px-1",
              "text-muted-foreground text-xs",
              "hover:text-foreground transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              "disabled:cursor-not-allowed disabled:opacity-50",
              className,
            )}
            {...props}
          >
            <Hand className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate" title={current}>
              {current}
            </span>
            <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            collisionPadding={8}
            align="start"
            className={cn(
              "bg-popover text-popover-foreground z-50 min-w-[12rem] overflow-x-hidden overflow-y-auto rounded-lg border p-1 shadow-md",
              "max-h-[var(--radix-dropdown-menu-content-available-height)] max-w-[var(--radix-dropdown-menu-content-available-width)]",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            <DropdownMenu.RadioGroup
              value={value}
              onValueChange={(next) => onChange(next as ApprovalMode)}
            >
              {MODES.map((mode) => (
                <DropdownMenu.RadioItem
                  key={mode.value}
                  value={mode.value}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5",
                    "text-body-sm",
                    "focus:bg-muted data-[highlighted]:bg-muted focus:outline-none",
                  )}
                >
                  {t(mode.label)}
                  <DropdownMenu.ItemIndicator>
                    <Check className="text-primary size-3.5" aria-hidden="true" />
                  </DropdownMenu.ItemIndicator>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );
  },
);
ApprovalModeSelector.displayName = "ApprovalModeSelector";

export type { ApprovalModeSelectorProps };
export { ApprovalModeSelector };
