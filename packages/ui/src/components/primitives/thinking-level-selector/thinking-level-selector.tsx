"use client";

import type { SelectHTMLAttributes } from "react";
import { forwardRef } from "react";

import { cn } from "../../../lib/cn.js";
import { isDev } from "../../../lib/env.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * ThinkingLevelSelector — multi-state combobox for LLM reasoning budget.
 *
 * Mirrors the OpenClaw Control UI thinking selector. Values follow the SDK's
 * `Agent.thinking` parameter ("minimal" | "low" | "medium" | "high" | "xhigh")
 * plus a sentinel "off" and the special "inherited" mode that means "use the
 * value resolved by the parent agent/session".
 *
 * Pure UI primitive. No backend dependency. Consumer wires `value` from agent
 * state and persists `onChange` selections wherever it pleases.
 *
 * Phase 1 of `loopzero-ui-parity-plan.md` (T1.1).
 */

export type ThinkingLevel = "off" | "minimal" | "low" | "medium" | "high" | "xhigh";

export type ThinkingLevelOrInherited = ThinkingLevel | "inherited";

export interface ThinkingLevelSelectorProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "defaultValue" | "onChange"> {
  value: ThinkingLevelOrInherited;
  inheritedValue?: ThinkingLevel;
  onChange: (value: ThinkingLevelOrInherited) => void;
  disabled?: boolean;
  className?: string;
  "data-testid"?: string;
}

const OVERRIDE_OPTIONS: ThinkingLevel[] = ["off", "minimal", "low", "medium", "high", "xhigh"];

const LEVEL_LABEL = {
  off: "thinkingLevelSelector.off",
  minimal: "thinkingLevelSelector.minimal",
  low: "thinkingLevelSelector.low",
  medium: "thinkingLevelSelector.medium",
  high: "thinkingLevelSelector.high",
  xhigh: "thinkingLevelSelector.xhigh",
} as const satisfies Record<ThinkingLevel, MessageKey>;

export const ThinkingLevelSelector = forwardRef<HTMLSelectElement, ThinkingLevelSelectorProps>(
  (
    {
      value,
      inheritedValue,
      onChange,
      disabled = false,
      className,
      "data-testid": dataTestId,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    if (isDev() && value === "inherited" && inheritedValue === undefined) {
      // biome-ignore lint/suspicious/noConsole: dev-only warning when caller passes value="inherited" without inheritedValue
      console.warn(
        '[ThinkingLevelSelector] value="inherited" but no inheritedValue prop — rendering as "Inherited".',
      );
    }
    return (
      <select
        data-slot="thinking-level-selector"
        ref={ref}
        // A label element names it already when it has an id from a field.
        aria-label={
          props.id || props["aria-labelledby"] ? undefined : t("thinkingLevelSelector.name")
        }
        {...props}
        className={cn(
          "border-muted-foreground/75 bg-background h-8 max-w-full rounded-md border px-2 py-1 text-sm",
          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value as ThinkingLevelOrInherited)}
        data-testid={dataTestId ?? "thinking-level-selector"}
      >
        <option value="inherited">
          {inheritedValue === undefined
            ? t("thinkingLevelSelector.inherited")
            : t("thinkingLevelSelector.inheritedFrom", { level: t(LEVEL_LABEL[inheritedValue]) })}
        </option>
        {OVERRIDE_OPTIONS.map((level) => (
          <option key={level} value={level}>
            {level === "off"
              ? t("thinkingLevelSelector.offOption")
              : t("thinkingLevelSelector.override", { level: t(LEVEL_LABEL[level]) })}
          </option>
        ))}
      </select>
    );
  },
);
ThinkingLevelSelector.displayName = "ThinkingLevelSelector";
