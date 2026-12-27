import type { ReactNode } from "react";
import { forwardRef } from "react";
import { UsageMeterView, type UsageMeterViewProps } from "./usage-meter-view.client.js";

export interface UsageMetric {
  /** Display label (e.g. "Fast Data Transfer"). */
  label: ReactNode;
  /** Current consumption. */
  value: number;
  /** Maximum allowed in the current period. */
  max: number;
  /** Unit string (e.g. "GB", "req", "min"). Rendered after value/max. */
  unit?: string;
  /** Optional custom formatter — overrides default `${value} / ${max} ${unit}`. */
  formatter?: (value: number, max: number, unit?: string) => string;
}

export interface UsageMeterProps extends Omit<UsageMeterViewProps, "metrics"> {
  /** Array of metrics to display. Order preserved. */
  metrics: UsageMetric[];
}

/**
 * UsageMeter — multi-metric stacked usage card.
 *
 * PaaS-shape sibling of `<CostMeter>` (which is mono-USD). Displays N
 * metrics with arbitrary units (GB, requests, build-minutes, seats) per
 * the reference LoopScaleCloud dashboard mockup. Each row = label + value/max
 * + `<Progress>` fill bar.
 *
 * Composition:
 *
 *   <UsageMeter
 *     title="Last 30 days"
 *     action={<Button size="sm" variant="secondary">Upgrade</Button>}
 *     metrics={[
 *       { label: "Fast Data Transfer", value: 0, max: 100, unit: "GB" },
 *       { label: "Edge Requests", value: 0, max: 1_000_000, unit: "req",
 *         formatter: (v, m) => `${v} / ${m >= 1e6 ? `${m / 1e6}M` : m}` },
 *     ]}
 *   />
 *
 * Over-quota detection: when `value > max`, the value text gets the
 * `text-warning` class and the underlying `<Progress>` uses
 * `intent="warning"` (bar fills 100% via Progress's own clamping).
 *
 * `compact` mode renders only the bars (no label/value text) — useful in
 * narrow nav-bar slots.
 *
 * Imports the sibling `<Progress>` primitive via relative path (per RFC
 * dashboard-paas-primitives D3) — primitives must not depend on the
 * `loopzero-ui` barrel.
 */
const UsageMeter = forwardRef<HTMLDivElement, UsageMeterProps>(({ metrics, ...props }, ref) => (
  <UsageMeterView
    ref={ref}
    metrics={metrics.map(({ formatter, ...metric }) => ({
      ...metric,
      text: formatter?.(metric.value, metric.max, metric.unit),
    }))}
    {...props}
  />
));
UsageMeter.displayName = "UsageMeter";

export { UsageMeter };
