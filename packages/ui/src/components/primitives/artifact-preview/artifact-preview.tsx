"use client";

import { Maximize2, RefreshCw, X } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

interface ArtifactPreviewProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  /** Optional source/destination label (e.g. "Google Drive", "Local · ~/reports"). */
  source?: ReactNode;
  /**
   * Tabs at the bottom of the artifact (e.g. "Expense Report | Currency Summary").
   * Caller controls the active state externally.
   */
  tabs?: ReactNode;
  /**
   * Top toolbar actions, in place of the default one. The default shows Refresh, Maximize and
   * Close, each only when its callback (`onRefresh`, `onMaximize`, `onClose`) is given.
   */
  toolbar?: ReactNode;
  onMaximize?: () => void;
  /** May return a promise: Refresh is then busy until it settles, and a rejection is shown. */
  onRefresh?: () => void | Promise<void>;
  onClose?: () => void;
}

/**
 * ArtifactPreview — shell for previewing a generated artifact (XLSX, PDF, image…).
 *
 * Renders a toolbar + content slot + optional bottom tabs. The actual preview
 * (spreadsheet, PDF embed, image) is the caller's `children`, so this stays
 * dependency-free.
 */
const ArtifactPreview = forwardRef<HTMLElement, ArtifactPreviewProps>(
  (
    { className, title, source, tabs, toolbar, onMaximize, onRefresh, onClose, children, ...props },
    ref,
  ) => {
    const t = useLabels();
    const titleId = useId();
    const refresh = useAsyncAction();
    return (
      <section
        data-slot="artifact-preview"
        ref={ref}
        className={cn(
          "border-border bg-card flex h-full flex-col overflow-hidden rounded-xl border",
          className,
        )}
        {...props}
      >
        <header className="border-border/40 flex shrink-0 items-center gap-3 border-b px-3 py-2">
          <div className="min-w-0 flex-1">
            <p
              id={titleId}
              className="text-body-sm text-foreground truncate font-medium"
              title={typeof title === "string" ? title : undefined}
            >
              {title}
            </p>
            {source ? (
              <p
                className="text-label text-muted-foreground truncate font-mono"
                title={typeof source === "string" ? source : undefined}
              >
                {source}
              </p>
            ) : null}
          </div>
          {toolbar ?? (
            <div className="flex shrink-0 items-center gap-1">
              {onRefresh ? (
                <ToolbarButton
                  onClick={() => refresh.run(onRefresh)}
                  aria-label={t("artifactPreview.refresh")}
                  aria-busy={refresh.pending}
                >
                  <RefreshCw
                    className={cn("size-3.5", refresh.pending && "animate-spin")}
                    aria-hidden="true"
                  />
                </ToolbarButton>
              ) : null}
              {onMaximize ? (
                <ToolbarButton onClick={onMaximize} aria-label={t("artifactPreview.maximize")}>
                  <Maximize2 className="size-3.5" aria-hidden="true" />
                </ToolbarButton>
              ) : null}
              {onClose ? (
                <ToolbarButton onClick={onClose} aria-label={t("artifactPreview.close")}>
                  <X className="size-3.5" aria-hidden="true" />
                </ToolbarButton>
              ) : null}
            </div>
          )}
        </header>
        {refresh.error !== undefined ? (
          <p
            role="alert"
            className="border-border/40 text-body-sm text-destructive shrink-0 border-b px-3 py-2 [overflow-wrap:anywhere]"
          >
            {t("artifactPreview.refreshFailed", { error: refresh.error })}
          </p>
        ) : null}
        <section
          {...scrollRegion()}
          aria-labelledby={titleId}
          className={cn(SCROLL_REGION_FOCUS, "min-h-0 flex-1 overflow-auto")}
        >
          {children ?? (
            <p className="text-body-sm text-muted-foreground p-4">{t("artifactPreview.empty")}</p>
          )}
        </section>
        {tabs ? (
          <footer className="border-border/40 flex shrink-0 flex-wrap items-center gap-1 border-t px-2 py-1">
            {tabs}
          </footer>
        ) : null}
      </section>
    );
  },
);
ArtifactPreview.displayName = "ArtifactPreview";

function ToolbarButton({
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
      className={cn(
        "text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1.5 transition-colors",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      {children}
    </button>
  );
}

export { ArtifactPreview };
