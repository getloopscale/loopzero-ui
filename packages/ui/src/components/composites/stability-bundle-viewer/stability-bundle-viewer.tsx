"use client";

import { AlertTriangle, ChevronDown, CircleX, Info, type LucideIcon } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useState } from "react";

import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

/**
 * StabilityBundleViewer — inspector for a stability-bundle JSON produced by a
 * server crash. Sections (error, env, config, metadata) collapse independently.
 *
 * EC-9: handles bundles missing optional sections gracefully. Renderer DOES
 * NOT redact env values — bundle writer is expected to redact at emit-time.
 */

export type StabilitySeverity = "fatal" | "error" | "warn";

export interface StabilityBundle {
  timestamp: string;
  severity: StabilitySeverity;
  summary: string;
  error?: { name: string; message: string; stack?: string };
  env?: Record<string, string>;
  config?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface StabilityBundleViewerProps {
  bundle: StabilityBundle;
  /** Copies the bundle. A rejection shows its message. */
  onCopy?: () => void | Promise<void>;
  className?: string;
  "data-testid"?: string;
}

const SEVERITY_META: Record<
  StabilitySeverity,
  { icon: LucideIcon; className: string; label: MessageKey }
> = {
  fatal: {
    icon: CircleX,
    className: "text-destructive",
    label: "stabilityBundleViewer.fatal",
  },
  error: {
    icon: AlertTriangle,
    className: "text-warning",
    label: "stabilityBundleViewer.error",
  },
  warn: {
    icon: Info,
    className: "text-info",
    label: "stabilityBundleViewer.warn",
  },
};

interface CollapsibleSectionProps {
  title: string;
  testId: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

function CollapsibleSection({
  title,
  testId,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-border rounded-sm border" data-testid={testId}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="hover:bg-muted/30 focus-visible:ring-ring flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2 text-left text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
        aria-expanded={open}
        data-testid={`${testId}-toggle`}
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            "text-muted-foreground size-4 shrink-0 transition-transform",
            !open && "-rotate-90",
          )}
          aria-hidden="true"
        />
      </button>
      {open && <div className="border-border border-t px-3 py-2">{children}</div>}
    </section>
  );
}

function CodeRegion({
  label,
  children,
  ...props
}: HTMLAttributes<HTMLPreElement> & { label: string }) {
  return (
    <section
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a long line scrolls, and the keyboard has to reach it
      tabIndex={0}
      aria-label={label}
      className="bg-muted/30 focus-visible:ring-ring overflow-x-auto rounded-sm p-2 text-xs [overflow-wrap:normal] focus-visible:ring-2 focus-visible:outline-none"
    >
      <pre {...props}>{children}</pre>
    </section>
  );
}

export const StabilityBundleViewer = forwardRef<HTMLDivElement, StabilityBundleViewerProps>(
  ({ bundle, onCopy, className, "data-testid": dataTestId }, ref) => {
    const t = useLabels();
    const { pending, error: copyError, run } = useAsyncAction();
    const meta = SEVERITY_META[bundle.severity] ?? SEVERITY_META.error;
    const Icon = meta.icon;
    const envEntries = bundle.env !== undefined ? Object.entries(bundle.env) : [];
    const configEntries = bundle.config !== undefined ? Object.entries(bundle.config) : [];
    const metadataEntries = bundle.metadata !== undefined ? Object.entries(bundle.metadata) : [];

    return (
      <div
        data-slot="stability-bundle-viewer"
        ref={ref}
        className={cn("flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]", className)}
        data-testid={dataTestId ?? "stability-bundle-viewer"}
      >
        <header className="border-border bg-card flex items-start gap-3 rounded-sm border p-3">
          <Icon className={cn("size-5 shrink-0", meta.className)} aria-hidden />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span
                className={cn("text-sm font-semibold", meta.className)}
                data-testid="stability-severity"
              >
                {t(meta.label)}
              </span>
              <time
                className="text-muted-foreground text-xs"
                dateTime={bundle.timestamp}
                data-testid="stability-timestamp"
              >
                {bundle.timestamp}
              </time>
            </div>
            <p className="mt-1 text-sm" data-testid="stability-summary">
              {bundle.summary}
            </p>
            {copyError ? (
              <p role="alert" className="text-destructive mt-1 text-sm">
                {t("stabilityBundleViewer.copyFailed", { reason: copyError })}
              </p>
            ) : null}
          </div>
          {onCopy !== undefined && (
            <button
              type="button"
              onClick={() => run(onCopy)}
              aria-disabled={pending || undefined}
              className="border-border hover:bg-muted/30 focus-visible:ring-ring shrink-0 rounded-sm border px-2 py-1 text-xs focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
              data-testid="stability-copy"
            >
              {t("stabilityBundleViewer.copy")}
            </button>
          )}
        </header>

        {bundle.error !== undefined && (
          <CollapsibleSection
            title={t("stabilityBundleViewer.error")}
            testId="stability-section-error"
          >
            <p className="font-mono text-sm">
              <strong>{bundle.error.name}</strong>: {bundle.error.message}
            </p>
            {bundle.error.stack !== undefined && bundle.error.stack.length > 0 && (
              <div className="mt-2">
                <CodeRegion label={t("stabilityBundleViewer.stack")} data-testid="stability-stack">
                  {bundle.error.stack}
                </CodeRegion>
              </div>
            )}
          </CollapsibleSection>
        )}

        {envEntries.length > 0 && (
          <CollapsibleSection
            title={t("stabilityBundleViewer.environment", { total: envEntries.length })}
            testId="stability-section-env"
            defaultOpen={false}
          >
            <table className="w-full text-xs">
              <thead className="text-muted-foreground">
                <tr>
                  <th scope="col" className="text-left">
                    {t("stabilityBundleViewer.key")}
                  </th>
                  <th scope="col" className="text-left">
                    {t("stabilityBundleViewer.value")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {envEntries.map(([k, v]) => (
                  <tr key={k} className="border-border border-t">
                    <td className="py-1 pr-2 font-mono">{k}</td>
                    <td className="py-1 font-mono">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CollapsibleSection>
        )}

        {configEntries.length > 0 && (
          <CollapsibleSection
            title={t("stabilityBundleViewer.config")}
            testId="stability-section-config"
            defaultOpen={false}
          >
            <CodeRegion label={t("stabilityBundleViewer.config")}>
              {JSON.stringify(bundle.config, null, 2)}
            </CodeRegion>
          </CollapsibleSection>
        )}

        {metadataEntries.length > 0 && (
          <CollapsibleSection
            title={t("stabilityBundleViewer.metadata")}
            testId="stability-section-metadata"
            defaultOpen={false}
          >
            <CodeRegion label={t("stabilityBundleViewer.metadata")}>
              {JSON.stringify(bundle.metadata, null, 2)}
            </CodeRegion>
          </CollapsibleSection>
        )}
      </div>
    );
  },
);
StabilityBundleViewer.displayName = "StabilityBundleViewer";
