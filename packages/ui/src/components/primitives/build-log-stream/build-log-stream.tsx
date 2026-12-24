"use client";

import type { HTMLAttributes } from "react";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useStickToBottom } from "../../../hooks/use-stick-to-bottom/index.js";
import { cn } from "../../../lib/cn.js";
import { isDev } from "../../../lib/env.js";
import { type MessageKey, useI18n } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";

export type LogLevel = "info" | "warn" | "error" | "success" | "debug";

export interface LogLine {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
  source?: string;
}

const levelClasses: Record<LogLevel, string> = {
  info: "text-foreground",
  warn: "text-warning",
  error: "text-destructive",
  success: "text-success",
  debug: "text-muted-foreground",
};

const levelTagKeys = {
  info: "buildLogStream.tag.info",
  warn: "buildLogStream.tag.warn",
  error: "buildLogStream.tag.error",
  success: "buildLogStream.tag.success",
  debug: "buildLogStream.tag.debug",
} as const satisfies Record<LogLevel, MessageKey>;

const levelNameKeys = {
  info: "buildLogStream.level.info",
  warn: "buildLogStream.level.warn",
  error: "buildLogStream.level.error",
  success: "buildLogStream.level.success",
  debug: "buildLogStream.level.debug",
} as const satisfies Record<LogLevel, MessageKey>;

interface BuildLogStreamProps extends HTMLAttributes<HTMLDivElement> {
  lines: LogLine[];
  /**
   * If true, shows level filter chips above the stream.
   */
  filterable?: boolean;
  /**
   * Controlled filter — which levels are visible. Empty Set = show all.
   *
   * Pick one mode: either always pass `visibleLevels` + `onVisibleLevelsChange`
   * (controlled), or never (uncontrolled). Mixing the two between renders is
   * not supported and may produce surprising state.
   */
  visibleLevels?: Set<LogLevel>;
  onVisibleLevelsChange?: (levels: Set<LogLevel>) => void;
  /**
   * Height of the scrollable region.
   */
  height?: string | number;
  /**
   * Maximum number of lines rendered. When exceeded, only the tail is shown
   * and a banner indicates truncation. Defaults to 2000 — set higher with
   * caution; React reconciliation cost scales linearly.
   */
  maxLines?: number;
  /**
   * Screen-reader live-region politeness for newly appended lines. Defaults
   * to `"off"` because build-log streams can be high-volume; opt into
   * `"polite"` only when running the build in the foreground.
   */
  live?: "off" | "polite";
  /**
   * Keep the last line in view as lines arrive, until the person scrolls up. Default false.
   */
  follow?: boolean;
}

const ALL_LEVELS: LogLevel[] = ["info", "warn", "error", "success", "debug"];

/**
 * BuildLogStream — terminal-like log viewer with timestamps + level coloring.
 *
 * Used in Code workspace and PaaS deployment views. JetBrains Mono throughout. Lines are not
 * animated, and the region follows the tail only with `follow`.
 */
const BuildLogStream = forwardRef<HTMLDivElement, BuildLogStreamProps>(
  (
    {
      className,
      lines,
      filterable = true,
      visibleLevels,
      onVisibleLevelsChange,
      height = "320px",
      maxLines = 2000,
      live = "off",
      follow = false,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const tail = useStickToBottom<HTMLElement, HTMLOListElement>({ follow });
    const { formatNumber } = useI18n();
    // T4.1 (MF-4): suppress own aria-live when nested in container live region.
    const inLiveRegion = useInLiveRegion();
    const effectiveLive = inLiveRegion ? "off" : live;
    const [internalLevels, setInternalLevels] = useState<Set<LogLevel>>(new Set());
    const levels = visibleLevels ?? internalLevels;
    const updateLevels = onVisibleLevelsChange ?? setInternalLevels;

    // MEDIUM-002 / T6.5: warn (dev-only) when a consumer flips between
    // controlled and uncontrolled — React's own warning handles `value`/
    // `defaultValue` on form inputs but doesn't see our custom prop pair.
    const wasControlled = useRef<boolean | null>(null);
    useEffect(() => {
      if (!isDev()) return;
      const isControlled = visibleLevels !== undefined;
      if (wasControlled.current === null) {
        wasControlled.current = isControlled;
        return;
      }
      if (wasControlled.current !== isControlled) {
        // biome-ignore lint/suspicious/noConsole: dev-only diagnostic (MEDIUM-002)
        console.warn(
          `[loopzero-ui] BuildLogStream: \`visibleLevels\` prop switched between ${
            wasControlled.current ? "controlled" : "uncontrolled"
          } and ${isControlled ? "controlled" : "uncontrolled"} between renders. Pick one mode and keep it consistent.`,
        );
        wasControlled.current = isControlled;
      }
    }, [visibleLevels]);

    const filtered = useMemo(() => {
      if (levels.size === 0) return lines;
      return lines.filter((l) => levels.has(l.level));
    }, [lines, levels]);

    const truncated = filtered.length > maxLines;
    const visible = truncated ? filtered.slice(filtered.length - maxLines) : filtered;
    const hiddenCount = truncated ? filtered.length - maxLines : 0;

    const toggle = (level: LogLevel) => {
      const next = new Set(levels);
      if (next.has(level)) next.delete(level);
      else next.add(level);
      updateLevels(next);
    };

    return (
      <div
        data-slot="build-log-stream"
        ref={ref}
        className={cn("flex min-w-0 flex-col gap-2", className)}
        {...props}
      >
        {filterable ? (
          // biome-ignore lint/a11y/useSemanticElements: a fieldset would bring form semantics and its own box
          <div
            role="group"
            aria-label={t("buildLogStream.filter")}
            className="flex flex-wrap gap-1.5"
          >
            {ALL_LEVELS.map((level) => {
              const active = levels.size === 0 || levels.has(level);
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => toggle(level)}
                  aria-pressed={active}
                  className={cn(
                    "text-label inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 font-mono tracking-wider uppercase",
                    "duration-base ease-out-soft transition-colors",
                    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                    active
                      ? "border-border bg-muted text-foreground"
                      : "border-border/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full border border-current",
                      levelClasses[level],
                      active && "bg-current",
                    )}
                  />
                  {t(levelNameKeys[level])}
                </button>
              );
            })}
          </div>
        ) : null}
        <div
          {...scrollRegion(t("buildLogStream.label"))}
          ref={follow ? tail.scrollRef : undefined}
          className={cn(
            "border-border bg-card overflow-y-auto rounded-lg border",
            SCROLL_REGION_FOCUS,
            "text-code-sm font-mono",
          )}
          style={{ height }}
        >
          {truncated ? (
            // Not a status: it changes with every new line, and a build log is quiet by default.
            <p className="border-border/30 bg-muted/40 text-label text-muted-foreground border-b px-4 py-1.5">
              {t("buildLogStream.truncated", {
                count: hiddenCount,
                shown: formatNumber(maxLines),
                total: formatNumber(filtered.length),
                hidden: formatNumber(hiddenCount),
              })}
            </p>
          ) : null}
          {visible.length === 0 ? (
            <p className="text-muted-foreground px-4 py-3">
              {t(lines.length === 0 ? "buildLogStream.empty" : "buildLogStream.emptyFilter")}
            </p>
          ) : (
            <ol
              ref={follow ? tail.contentRef : undefined}
              className="divide-border/30 divide-y"
              aria-live={effectiveLive}
              aria-atomic="false"
            >
              {visible.map((line) => (
                <li
                  key={line.id}
                  className="hover:bg-muted/30 grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3 px-4 py-1.5 leading-relaxed"
                >
                  <span className="text-muted-foreground select-none">{line.timestamp}</span>
                  <span className={cn("font-semibold select-none", levelClasses[line.level])}>
                    [{t(levelTagKeys[line.level])}]
                  </span>
                  <span className={cn("[overflow-wrap:anywhere]", levelClasses[line.level])}>
                    {line.source ? (
                      <span className="text-muted-foreground mr-2">{line.source}:</span>
                    ) : null}
                    {line.message}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    );
  },
);
BuildLogStream.displayName = "BuildLogStream";

export { BuildLogStream };
