"use client";

import { ArrowLeft, ArrowRight, RotateCw } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

interface BrowserControlsProps extends HTMLAttributes<HTMLDivElement> {
  url: string;
  onUrlChange?: (next: string) => void;
  onBack?: () => void;
  onForward?: () => void;
  /** May return a promise: Reload is then busy until it settles, and a rejection is shown. */
  onReload?: () => void | Promise<void>;
  /**
   * Disable URL editing (some previews are read-only).
   */
  readOnlyUrl?: boolean;
}

/**
 * BrowserControls — back/forward/reload + URL bar.
 *
 * Used as the top of PreviewPanel in the Code workspace.
 */
const BrowserControls = forwardRef<HTMLDivElement, BrowserControlsProps>(
  ({ className, url, onUrlChange, onBack, onForward, onReload, readOnlyUrl, ...props }, ref) => {
    const t = useLabels();
    const reload = useAsyncAction();
    return (
      <div
        data-slot="browser-controls"
        ref={ref}
        className={cn(
          "border-border bg-card flex flex-wrap items-center gap-1 border-b px-3 py-2",
          className,
        )}
        {...props}
      >
        <NavBtn aria-label={t("browserControls.back")} {...(onBack ? { onClick: onBack } : {})}>
          <ArrowLeft className="size-3.5" aria-hidden="true" />
        </NavBtn>
        <NavBtn
          aria-label={t("browserControls.forward")}
          {...(onForward ? { onClick: onForward } : {})}
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </NavBtn>
        <NavBtn
          aria-label={t("browserControls.reload")}
          aria-busy={reload.pending}
          {...(onReload ? { onClick: () => reload.run(onReload) } : {})}
        >
          <RotateCw
            className={cn("size-3.5", reload.pending && "animate-spin")}
            aria-hidden="true"
          />
        </NavBtn>
        <input
          type="url"
          value={url}
          onChange={(e) => onUrlChange?.(e.target.value)}
          readOnly={readOnlyUrl ?? !onUrlChange}
          aria-label={t("browserControls.address")}
          className={cn(
            "border-border bg-muted/40 ml-2 h-7 min-w-0 flex-1 rounded-md border px-2",
            "text-code-sm text-foreground font-mono",
            "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
          )}
        />
        {reload.error !== undefined ? (
          <p
            role="alert"
            className="text-body-sm text-destructive basis-full pt-1 [overflow-wrap:anywhere]"
          >
            {t("browserControls.reloadFailed", { error: reload.error })}
          </p>
        ) : null}
      </div>
    );
  },
);
BrowserControls.displayName = "BrowserControls";

function NavBtn({
  onClick,
  children,
  "aria-label": ariaLabel,
  "aria-busy": ariaBusy,
}: {
  onClick?: () => void;
  children: ReactNode;
  "aria-label": string;
  "aria-busy"?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-busy={ariaBusy}
      disabled={!onClick}
      className={cn(
        "text-muted-foreground hover:bg-muted hover:text-foreground inline-grid size-7 shrink-0 place-items-center rounded-md transition-colors",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
        "enabled:cursor-pointer disabled:opacity-50 disabled:hover:bg-transparent",
      )}
    >
      {children}
    </button>
  );
}

export { BrowserControls };
