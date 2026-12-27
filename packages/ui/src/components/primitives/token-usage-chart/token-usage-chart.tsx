"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useMemo, useRef } from "react";
import { cn } from "../../../lib/cn.js";
import { type I18n, useI18n } from "../../../lib/i18n/index.js";
import { toUsageMetrics } from "./usage-metrics.js";

export interface TokenUsagePoint {
  /** ISO date or friendly label for the x-axis tooltip. */
  label: string;
  /** Input tokens for this period (e.g. day). */
  input: number;
  /** Output tokens for this period. */
  output: number;
}

interface TokenUsageChartProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  points: TokenUsagePoint[];
  /** Title above the chart. Default "Token usage". */
  title?: ReactNode;
  /** Chart height in px. Default 160. */
  height?: number;
  /** Show legend below the chart. Default true. */
  showLegend?: boolean;
  /**
   * Maximum number of periods to render. When `points.length` exceeds this, the
   * series is binned (summed in equal-width windows) so the chart stays
   * legible and SVG node count stays bounded. With `splitSeries` each period draws two bars, so
   * the chart can show twice this many bars. Default 60.
   */
  maxBars?: number;
  /**
   * Fix the y-axis maximum (the token value mapped to 100% height) so multiple
   * charts share a scale. When omitted, the scale auto-fits the data. Bars whose
   * value exceeds `maxScale` are clamped to 100% (the tooltip + a11y table still
   * show the true number).
   */
  maxScale?: number;
  /**
   * Render input and output as two adjacent (grouped) bars per period instead of
   * one stacked bar. Default false (stacked).
   */
  splitSeries?: boolean;
}

function binPoints(points: TokenUsagePoint[], maxBars: number): TokenUsagePoint[] {
  if (points.length <= maxBars) return points;
  const binSize = Math.ceil(points.length / maxBars);
  const out: TokenUsagePoint[] = [];
  for (let i = 0; i < points.length; i += binSize) {
    const slice = points.slice(i, i + binSize);
    if (slice.length === 0) continue;
    const first = slice[0]?.label ?? "";
    const last = slice[slice.length - 1]?.label ?? first;
    out.push({
      label: slice.length === 1 ? first : `${first}…${last}`,
      input: slice.reduce((a, p) => a + p.input, 0),
      output: slice.reduce((a, p) => a + p.output, 0),
    });
  }
  return out;
}

const formatTokens = (n: number, formatNumber: I18n["formatNumber"]) => {
  const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false };
  if (n >= 1_000_000) return `${formatNumber(n / 1_000_000, oneDecimal)}M`;
  if (n >= 1_000) return `${formatNumber(n / 1_000, oneDecimal)}k`;
  return formatNumber(n);
};

/** Past this many bars a label per bar has no room, so only the first and the last are shown. */
const MAX_AXIS_LABELS = 12;

function axisLabelClass(idx: number, barCount: number): string {
  if (barCount <= MAX_AXIS_LABELS) return "text-center";
  return idx === 0 ? "text-left" : "text-right";
}

/**
 * TokenUsageChart — stacked-bar chart of input vs output tokens over time.
 *
 * Pure SVG, no chart lib. Width is fluid; bars adjust to viewBox. Hovering a bar shows its numbers
 * in the native tooltip, and a tap or a click shows them all. The same numbers are in a table that screen readers read and that shows
 * up when it takes keyboard focus. Output bars are solid and input bars are outlined, so the two
 * series do not depend on color.
 */
const TokenUsageChart = forwardRef<HTMLDivElement, TokenUsageChartProps>(
  (
    {
      className,
      points,
      title,
      height = 160,
      showLegend = true,
      maxBars = 60,
      maxScale,
      splitSeries = false,
      ...props
    },
    ref,
  ) => {
    const { t, formatNumber } = useI18n();
    const tableRef = useRef<HTMLElement>(null);
    const heading = title === undefined ? t("tokenUsageChart.title") : title;
    const tokens = (n: number) => formatTokens(n, formatNumber);
    // Two periods may carry the same label, so the position is part of the key.
    const series = useMemo(
      () => binPoints(points, maxBars).map((p, idx) => ({ ...p, key: `${idx}-${p.label}` })),
      [points, maxBars],
    );
    const autoMax = Math.max(1, ...series.map((p) => p.input + p.output));
    const max = maxScale && maxScale > 0 ? maxScale : autoMax;
    const pct = (value: number): number => Math.min(100, (value / max) * 100);
    const barCount = series.length;
    const barWidth = 100 / Math.max(1, barCount);
    const gap = Math.min(2, barWidth * 0.2);
    const innerWidth = barWidth - gap;

    const axisPoints =
      barCount > MAX_AXIS_LABELS ? series.filter((_, i) => i === 0 || i === barCount - 1) : series;

    const total = toUsageMetrics(series).total;

    return (
      <section
        data-slot="token-usage-chart"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        aria-label={t("tokenUsageChart.name")}
        {...props}
      >
        <header className="flex flex-wrap items-baseline justify-between gap-x-3">
          {heading ? (
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
          ) : (
            <span />
          )}
          {barCount > 0 ? (
            <span className="text-label text-muted-foreground min-w-0 font-mono tabular-nums">
              {t("tokenUsageChart.total", { total: tokens(total) })}
            </span>
          ) : null}
        </header>
        {barCount === 0 ? (
          <p className="text-body-sm text-muted-foreground py-8 text-center">{t("usage.empty")}</p>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1">
              {/* Y-axis ticks */}
              <div
                className="text-label text-muted-foreground flex flex-col justify-between font-mono leading-none"
                style={{ height }}
                aria-hidden="true"
              >
                <span className="tabular-nums">{tokens(max)}</span>
                <span className="tabular-nums">{tokens(max / 2)}</span>
                <span className="tabular-nums">0</span>
              </div>
              {/* Chart */}
              {/* biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard reaches the table by itself */}
              <svg
                onClick={() => tableRef.current?.focus()}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="w-full"
                style={{ height }}
                role="img"
                aria-label={t("tokenUsageChart.periods", { count: barCount })}
              >
                {/* gridlines */}
                {[25, 50, 75].map((y) => (
                  <line
                    key={y}
                    x1={0}
                    y1={y}
                    x2={100}
                    y2={y}
                    stroke="var(--border)"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {series.map((p, idx) => {
                  const x = idx * barWidth + gap / 2;
                  const titleText = t("tokenUsageChart.bar", {
                    label: p.label,
                    input: tokens(p.input),
                    output: tokens(p.output),
                  });
                  if (splitSeries) {
                    // Grouped: input + output as two adjacent half-width bars, each
                    // scaled independently (and clamped) to the scale.
                    const half = innerWidth / 2;
                    const inputH = pct(p.input);
                    const outputH = pct(p.output);
                    return (
                      <g key={p.key}>
                        <title>{titleText}</title>
                        <rect
                          x={x}
                          y={100 - inputH}
                          width={half}
                          height={inputH}
                          fill="var(--muted)"
                          stroke="var(--primary)"
                          vectorEffect="non-scaling-stroke"
                        />
                        <rect
                          x={x + half}
                          y={100 - outputH}
                          width={half}
                          height={outputH}
                          fill="var(--primary)"
                          stroke="var(--primary)"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    );
                  }
                  // Stacked: output on top of input. The total is clamped to the
                  // scale, then split PROPORTIONALLY so the two segments tile to the
                  // clamped total without overlap (a bar over `maxScale` keeps its
                  // input/output ratio instead of both segments hitting 100%).
                  const periodTotal = p.input + p.output;
                  const totalH = pct(periodTotal);
                  const outputH = periodTotal > 0 ? (totalH * p.output) / periodTotal : 0;
                  const inputH = totalH - outputH;
                  return (
                    <g key={p.key}>
                      <title>{titleText}</title>
                      {/* output (top, solid) */}
                      <rect
                        x={x}
                        y={100 - totalH}
                        width={innerWidth}
                        height={outputH}
                        fill="var(--primary)"
                        stroke="var(--primary)"
                        vectorEffect="non-scaling-stroke"
                      />
                      {/* input (bottom, outlined) */}
                      <rect
                        x={x}
                        y={100 - inputH}
                        width={innerWidth}
                        height={inputH}
                        fill="var(--muted)"
                        stroke="var(--primary)"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                })}
              </svg>
              {/* x-axis labels, in the chart column */}
              <div
                className="text-label text-muted-foreground col-start-2 grid font-mono"
                style={{ gridTemplateColumns: `repeat(${axisPoints.length}, minmax(0, 1fr))` }}
                aria-hidden="true"
              >
                {axisPoints.map((p, idx) => (
                  <span
                    key={p.key}
                    title={p.label}
                    className={cn("truncate", axisLabelClass(idx, barCount))}
                  >
                    {p.label}
                  </span>
                ))}
              </div>
            </div>
            {/* The numbers behind the bars (WCAG 1.1.1). `<title>` per bar is unreliably exposed across
             * NVDA, VoiceOver and JAWS, and a keyboard cannot open it, so the table is hidden from
             * sight only until it takes focus. */}
            <section
              aria-label={t("tokenUsageChart.table")}
              ref={tableRef}
              // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region has to be reachable
              tabIndex={0}
              className="focus-visible:ring-ring text-label sr-only font-mono focus:not-sr-only focus:mt-3 focus:block focus:max-h-48 focus:overflow-auto focus-visible:rounded-md focus-visible:ring-2 focus-visible:outline-none"
            >
              <table className="w-full text-left tabular-nums">
                <caption className="sr-only">{t("tokenUsageChart.table")}</caption>
                <thead className="text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-2 py-1 font-medium">
                      {t("tokenUsageChart.period")}
                    </th>
                    <th scope="col" className="px-2 py-1 font-medium">
                      {t("tokenUsageChart.inputTokens")}
                    </th>
                    <th scope="col" className="px-2 py-1 font-medium">
                      {t("tokenUsageChart.outputTokens")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {series.map((p) => (
                    <tr key={p.key}>
                      <td className="px-2 py-1">{p.label}</td>
                      <td className="px-2 py-1">{p.input}</td>
                      <td className="px-2 py-1">{p.output}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            {showLegend ? (
              <footer className="text-label text-muted-foreground mt-3 flex flex-wrap items-center gap-x-4 font-mono">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="bg-muted border-primary size-2 rounded-xs border"
                    aria-hidden="true"
                  />
                  {t("tokenUsageChart.input")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="bg-primary size-2 rounded-xs" aria-hidden="true" />
                  {t("tokenUsageChart.output")}
                </span>
              </footer>
            ) : null}
          </>
        )}
      </section>
    );
  },
);
TokenUsageChart.displayName = "TokenUsageChart";

export { TokenUsageChart };
