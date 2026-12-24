"use client";

/**
 * `<ToolCallPart>` — renders a `ToolUIPart` (static `tool-${name}` or
 * `dynamic-tool`) as an inline card with the tool name, the input args, the
 * resolved output / error, and the current invocation state.
 *
 * Uses our `<Card>` primitive (composite-layer dep is allowed).
 */
import { AlertCircleIcon, CheckCircleIcon, LoaderIcon, ShieldIcon, WrenchIcon } from "lucide-react";
import type { JSX, ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";
import type { ToolUIPart } from "../../../types/chat.js";

export interface ToolCallPartProps {
  part: ToolUIPart;
}

function deriveToolName(part: ToolUIPart): string {
  if (part.toolName) return part.toolName;
  if (part.type === "dynamic-tool") return "dynamic-tool";
  // type is `tool-${name}` — strip the prefix
  return part.type.slice("tool-".length);
}

function stateBadge(state: ToolUIPart["state"]): {
  icon: ReactNode;
  label: MessageKey;
  tone: string;
} {
  switch (state) {
    case "input-streaming":
      return {
        icon: <LoaderIcon className="size-3.5 animate-spin" aria-hidden="true" />,
        label: "agentToolRenderer.streamingInput",
        tone: "text-muted-foreground",
      };
    case "input-available":
      return {
        icon: <WrenchIcon className="size-3.5" aria-hidden="true" />,
        label: "agentToolRenderer.ready",
        tone: "text-primary",
      };
    case "approval-requested":
      return {
        icon: <ShieldIcon className="size-3.5" aria-hidden="true" />,
        label: "agentToolRenderer.approvalRequested",
        tone: "text-warning",
      };
    case "approval-responded":
      return {
        icon: <ShieldIcon className="size-3.5" aria-hidden="true" />,
        label: "agentToolRenderer.approvalResponded",
        tone: "text-primary",
      };
    case "output-available":
      return {
        icon: <CheckCircleIcon className="size-3.5" aria-hidden="true" />,
        label: "agentToolRenderer.completed",
        tone: "text-success",
      };
    case "output-error":
      return {
        icon: <AlertCircleIcon className="size-3.5" aria-hidden="true" />,
        label: "agentToolRenderer.error",
        tone: "text-destructive",
      };
    case "output-denied":
      return {
        icon: <ShieldIcon className="size-3.5" aria-hidden="true" />,
        label: "agentToolRenderer.denied",
        tone: "text-destructive",
      };
    default:
      return {
        icon: <WrenchIcon className="size-3.5" aria-hidden="true" />,
        label: "agentToolRenderer.unknown",
        tone: "text-muted-foreground",
      };
  }
}

function safeStringify(value: unknown): string {
  if (value === undefined) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function ToolCallPart({ part }: ToolCallPartProps): JSX.Element {
  const t = useLabels();
  const inLiveRegion = useInLiveRegion();
  const failed = part.state === "output-error";
  const outputLabel = t(failed ? "agentToolRenderer.error" : "agentToolRenderer.output");
  const toolName = deriveToolName(part);
  const badge = stateBadge(part.state);
  const inputStr = safeStringify(part.input);
  const outputStr =
    part.state === "output-available" ? safeStringify(part.output) : (part.errorText ?? "");

  return (
    <div
      data-slot="tool-call-part"
      className={cn(
        "divide-border border-border bg-card my-3 divide-y overflow-hidden rounded-lg border",
        "shadow-sm",
      )}
      data-loopzero-tool-call={part.state}
    >
      <header className="bg-muted/30 flex items-center justify-between gap-3 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <WrenchIcon className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
          <span className="text-foreground text-label truncate font-mono" title={toolName}>
            {toolName}
          </span>
        </div>
        <span
          className={cn(
            "text-label-caps inline-flex shrink-0 items-center gap-1 font-mono tracking-wider uppercase",
            badge.tone,
          )}
        >
          {badge.icon}
          <span>{t(badge.label)}</span>
        </span>
      </header>

      {inputStr ? (
        <details open={part.state === "input-streaming"}>
          <summary className="focus-visible:ring-ring text-label-caps text-muted-foreground hover:text-foreground cursor-pointer px-3 py-1.5 font-mono tracking-wider uppercase focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset">
            {t("agentToolRenderer.input")}
          </summary>
          <pre
            {...scrollRegion(t("agentToolRenderer.input"))}
            className={cn(
              SCROLL_REGION_FOCUS,
              "bg-muted/20 text-code-sm overflow-x-auto px-3 py-2",
            )}
          >
            <code>{inputStr}</code>
          </pre>
        </details>
      ) : null}

      {outputStr ? (
        <div role={failed && !inLiveRegion ? "alert" : undefined}>
          <details open={failed || part.state === "output-available"}>
            <summary
              className={cn(
                "focus-visible:ring-ring text-label-caps hover:text-foreground cursor-pointer px-3 py-1.5 font-mono tracking-wider uppercase focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
                failed ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {outputLabel}
            </summary>
            <pre
              {...scrollRegion(outputLabel)}
              className={cn(
                "text-code-sm overflow-x-auto px-3 py-2",
                SCROLL_REGION_FOCUS,
                failed ? "bg-destructive/5" : "bg-muted/20",
              )}
            >
              <code>{outputStr}</code>
            </pre>
          </details>
        </div>
      ) : null}
    </div>
  );
}
