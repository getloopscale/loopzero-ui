import {
  AlertOctagon,
  Database,
  KeyRound,
  type LucideIcon,
  Network,
  ShieldOff,
} from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";

/**
 * AgentErrorCard — inline error / blocked-state card for an agent stream.
 *
 * Renders when the agent run hits a wall it can't recover from on its own:
 * rate limit, context overflow, auth lost, tool failure, network error.
 * Severity is always destructive; the `kind` drives the icon and helps the
 * consumer wire recovery actions in the footer slot.
 */

export type AgentErrorKind =
  "rate-limit" | "context-overflow" | "auth" | "tool-failure" | "network" | "generic";

const ICON_FOR_KIND: Record<AgentErrorKind, LucideIcon> = {
  "rate-limit": Database,
  "context-overflow": ShieldOff,
  auth: KeyRound,
  "tool-failure": AlertOctagon,
  network: Network,
  generic: AlertOctagon,
};

/**
 * G5 T2.3 — derive an AgentErrorKind from a LoopZeroErrorEnvelope `code` string.
 *
 * Maps the canonical LoopZeroErrorCode union (loopzero/server + loopzero-sdk
 * cross-layer envelope) to the AgentErrorKind that drives the icon + visual
 * severity in this primitive. Unknown codes fall back to 'generic'.
 *
 * Consumer pattern (without coupling to loopzero/server types):
 *
 * ```tsx
 * <AgentErrorCard envelopeCode={env.code} title={env.message} />
 * ```
 *
 * Or use the helper directly when fully controlling the kind prop:
 *
 * ```tsx
 * <AgentErrorCard kind={kindFromEnvelopeCode(env.code)} title={env.message} />
 * ```
 */
export function kindFromEnvelopeCode(code: string): AgentErrorKind {
  switch (code) {
    case "UNAUTHORIZED":
    case "FORBIDDEN":
    case "PROVIDER_KEY_MISSING":
      return "auth";
    case "RATE_LIMITED":
    case "TOO_MANY_REQUESTS":
    case "CREDENTIAL_POOL_EXHAUSTED":
      return "rate-limit";
    case "BAD_GATEWAY":
    case "SERVICE_UNAVAILABLE":
    case "GATEWAY_TIMEOUT":
      return "network";
    case "AGENT_RUN_ERROR":
      return "tool-failure";
    case "PAYLOAD_TOO_LARGE":
    case "CONTENT_TOO_LARGE":
      return "context-overflow";
    default:
      return "generic";
  }
}

interface AgentErrorCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  kind?: AgentErrorKind;
  /**
   * G5 T2.3 — canonical LoopZeroErrorCode (e.g. `"UNAUTHORIZED"`, `"RATE_LIMITED"`)
   * used to derive `kind` automatically. The explicit `kind` prop takes
   * precedence when both are passed. Pass `envelope.code` from a
   * `LoopZeroErrorEnvelope` directly — no coupling to loopzero/server types.
   */
  envelopeCode?: string;
  title: ReactNode;
  detail?: ReactNode;
  /** Recovery action slot (Retry, Reset, Re-auth, etc.). */
  actions?: ReactNode;
  timestamp?: ReactNode;
}

const AgentErrorCard = forwardRef<HTMLElement, AgentErrorCardProps>(
  ({ className, kind, envelopeCode, title, detail, actions, timestamp, ...props }, ref) => {
    // G5 T2.3: explicit `kind` wins; otherwise derive from envelopeCode; else 'generic'.
    const effectiveKind: AgentErrorKind =
      kind ?? (envelopeCode !== undefined ? kindFromEnvelopeCode(envelopeCode) : "generic");
    const Icon = ICON_FOR_KIND[effectiveKind];
    // T4.1 (MF-4): omit own aria-live when nested in a container live region.
    // role="alert" stays — alerts should announce even via outer region —
    // but we drop the explicit aria-live="assertive" attribute so AT doesn't
    // see two competing live region declarations.
    const inLiveRegion = useInLiveRegion();
    return (
      <section
        data-slot="agent-error-card"
        ref={ref}
        role="alert"
        aria-live={inLiveRegion ? undefined : "assertive"}
        className={cn(
          "border-destructive/40 bg-destructive/5 grid w-full grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex items-start gap-3">
          <span className="text-destructive mt-0.5 inline-flex shrink-0" aria-hidden="true">
            <Icon className="size-4" />
          </span>
          <div className="grid min-w-0 flex-1 gap-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <h4 className="font-display text-foreground text-title-md min-w-0 tracking-tight">
                {title}
              </h4>
              {timestamp ? (
                <span className="text-label text-muted-foreground min-w-0 font-mono tabular-nums">
                  {timestamp}
                </span>
              ) : null}
            </div>
            {detail ? (
              <p className="text-code-sm text-muted-foreground font-mono">{detail}</p>
            ) : null}
          </div>
        </header>
        {actions ? (
          <footer className="flex flex-wrap items-center justify-end gap-2">{actions}</footer>
        ) : null}
      </section>
    );
  },
);
AgentErrorCard.displayName = "AgentErrorCard";

export { AgentErrorCard };
