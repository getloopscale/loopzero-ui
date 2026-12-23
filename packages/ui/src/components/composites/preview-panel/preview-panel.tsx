"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";
import { BrowserControls } from "../../primitives/browser-controls/index.js";

interface PreviewPanelProps extends Omit<HTMLAttributes<HTMLElement>, "content"> {
  url: string;
  onUrlChange?: (next: string) => void;
  onBack?: () => void;
  onForward?: () => void;
  /** May return a promise: Reload is then busy until it settles, and a rejection is shown. */
  onReload?: () => void | Promise<void>;
  /**
   * Region rendered as the preview body. Typically an <iframe>.
   */
  content: ReactNode;
  /**
   * Optional logs section rendered below the preview (e.g. dev server output).
   */
  logsSlot?: ReactNode;
}

/**
 * PreviewPanel — browser preview with controls + integrated logs slot.
 *
 * The Code workspace shows live dev-server URL + HMR logs side-by-side; this
 * panel keeps both in a single card so the user doesn't switch contexts.
 */
const PreviewPanel = forwardRef<HTMLElement, PreviewPanelProps>(
  (
    { className, url, onUrlChange, onBack, onForward, onReload, content, logsSlot, ...props },
    ref,
  ) => {
    const t = useLabels();
    return (
      <section
        data-slot="preview-panel"
        ref={ref}
        className={cn(
          "border-border bg-card flex h-full flex-col overflow-hidden rounded-xl border",
          className,
        )}
        {...props}
      >
        <BrowserControls
          url={url}
          {...(onUrlChange ? { onUrlChange } : {})}
          {...(onBack ? { onBack } : {})}
          {...(onForward ? { onForward } : {})}
          {...(onReload ? { onReload } : {})}
        />
        <div className="bg-background min-h-0 flex-1 overflow-hidden">{content}</div>
        {logsSlot ? (
          <div
            {...scrollRegion(t("previewPanel.logs"))}
            className={cn(
              SCROLL_REGION_FOCUS,
              "border-border/40 bg-card max-h-48 shrink-0 overflow-auto border-t",
            )}
          >
            {logsSlot}
          </div>
        ) : null}
      </section>
    );
  },
);
PreviewPanel.displayName = "PreviewPanel";

export { PreviewPanel };
