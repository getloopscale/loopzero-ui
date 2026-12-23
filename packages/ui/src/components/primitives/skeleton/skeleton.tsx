import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";

/**
 * Skeleton — placeholder block shown while content is loading.
 *
 * Uses --muted as base + a subtle shimmer that follows the theme.
 * Compose multiple Skeletons to mirror your component layout while loading.
 *
 * Accessibility (LOW-004): the default `role="status"` + `aria-live="polite"`
 * announces "Loading" to screen readers. In loops or grids where many
 * Skeletons mount simultaneously, this can be noisy. Override per-instance
 * with `aria-live="off"` and/or `aria-hidden` when only one container-level
 * loading announcement is desired:
 *
 *   <div role="status" aria-live="polite" aria-label="Loading deployments">
 *     {placeholders.map(id => (
 *       <Skeleton key={id} aria-live="off" aria-hidden="true" className="h-8" />
 *     ))}
 *   </div>
 */
const Skeleton = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    // T4.1 (MF-4): when nested inside a container live region (BuildLogStream,
    // ChatThread, etc.), omit role/aria-live so AT doesn't announce every
    // placeholder mount as a separate "loading" event.
    const inLiveRegion = useInLiveRegion();
    const t = useLabels();
    return (
      // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the label is only set together with the role
      <div
        data-slot="skeleton"
        ref={ref}
        role={inLiveRegion ? undefined : "status"}
        aria-live={inLiveRegion ? undefined : "polite"}
        aria-label={inLiveRegion ? undefined : t("skeleton.loading")}
        className={cn("bg-muted animate-pulse rounded-md", className)}
        {...props}
      />
    );
  },
);
Skeleton.displayName = "Skeleton";

export { Skeleton };
