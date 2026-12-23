import {
  AlertCircle,
  Ban,
  Eye,
  Network,
  Pencil,
  Rocket,
  Sparkles,
  Terminal,
  Trash2,
} from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { LabelText } from "../../../lib/i18n/label-text.client.js";
import { Labelled } from "../../../lib/i18n/labelled.client.js";
import type { IconComponent } from "../../../lib/types.js";
import { CapabilityHint } from "./capability-hint.client.js";

export type CapabilityState = "enabled" | "disabled" | "blocked" | "active";

export interface Capability {
  id: string;
  /** Visible label. */
  label: ReactNode;
  /** Optional icon override. */
  icon?: IconComponent;
  /** Default state. */
  state?: CapabilityState;
  /** Longer description. The chip becomes a button that shows it under the row. */
  hint?: ReactNode;
}

interface CapabilityIndicatorProps extends HTMLAttributes<HTMLDivElement> {
  capabilities: Capability[];
}

const stateLabel = {
  enabled: "capabilityIndicator.enabled",
  active: "capabilityIndicator.active",
  disabled: "capabilityIndicator.disabled",
  blocked: "capabilityIndicator.blocked",
} as const satisfies Record<CapabilityState, MessageKey>;

/**
 * CapabilityIndicator — row of chips showing what the agent can currently do.
 *
 * Critical for transparency: the user should always see (e.g. in a top bar)
 * whether the agent has read/write/exec/network access enabled. The "active"
 * state pulses when a capability is in use.
 */
const stateClasses: Record<CapabilityState, string> = {
  enabled: "border-success/40 bg-card text-success",
  active: "border-primary/50 bg-card text-primary",
  disabled: "border-border/40 bg-muted text-muted-foreground line-through",
  blocked: "border-destructive/40 bg-card text-destructive",
};

/** Common capability presets — re-use these so apps don't reinvent labels. */
export const capabilityPresets = {
  read: { id: "read", label: "Read files", icon: Eye } as const,
  write: { id: "write", label: "Write files", icon: Pencil } as const,
  delete: { id: "delete", label: "Delete files", icon: Trash2 } as const,
  bash: { id: "bash", label: "Run shell", icon: Terminal } as const,
  network: { id: "network", label: "Network", icon: Network } as const,
  deploy: { id: "deploy", label: "Deploy", icon: Rocket } as const,
  llm: { id: "llm", label: "Sub-agents", icon: Sparkles } as const,
};

const presetLabel = {
  read: "capabilityIndicator.read",
  write: "capabilityIndicator.write",
  delete: "capabilityIndicator.delete",
  bash: "capabilityIndicator.bash",
  network: "capabilityIndicator.network",
  deploy: "capabilityIndicator.deploy",
  llm: "capabilityIndicator.llm",
} as const satisfies Record<keyof typeof capabilityPresets, MessageKey>;

/** The key of a preset's own label, and nothing once the app wrote another label. */
function presetKey(capability: Capability): MessageKey | undefined {
  if (!(capability.id in capabilityPresets)) return undefined;
  const id = capability.id as keyof typeof capabilityPresets;
  return capability.label === capabilityPresets[id].label ? presetLabel[id] : undefined;
}

const CapabilityIndicator = forwardRef<HTMLUListElement, CapabilityIndicatorProps>(
  ({ className, capabilities, ...props }, ref) => (
    <Labelled
      as="ul"
      labelId="capabilityIndicator.name"
      data-slot="capability-indicator"
      ref={ref}
      className={cn("flex flex-wrap items-center gap-1.5 [overflow-wrap:anywhere]", className)}
      {...(props as HTMLAttributes<HTMLElement>)}
    >
      {capabilities.length === 0 ? (
        <li className="text-body-sm text-muted-foreground">
          <LabelText id="capabilityIndicator.empty" />
        </li>
      ) : null}
      {capabilities.map((c) => {
        const Icon = c.icon ?? AlertCircle;
        const state = c.state ?? "enabled";
        const preset = presetKey(c);
        const chip = cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5",
          "text-label font-sans",
          "transition-colors",
          stateClasses[state],
        );
        const content = (
          <>
            <Icon
              aria-hidden="true"
              className={cn("size-3 shrink-0", state === "active" && "animate-pulse")}
            />
            <span className="min-w-0">{preset ? <LabelText id={preset} /> : c.label}</span>
            {state === "blocked" ? <Ban className="size-3 shrink-0" aria-hidden="true" /> : null}
            {state === "active" ? (
              <span className="bg-primary size-1.5 shrink-0 rounded-full" aria-hidden="true" />
            ) : null}
            <span className="sr-only">
              {" "}
              (<LabelText id={stateLabel[state]} />)
            </span>
          </>
        );
        return c.hint ? (
          <CapabilityHint key={c.id} hint={c.hint} className={chip}>
            {content}
          </CapabilityHint>
        ) : (
          <li key={c.id} className={chip}>
            {content}
          </li>
        );
      })}
    </Labelled>
  ),
);
CapabilityIndicator.displayName = "CapabilityIndicator";

export { CapabilityIndicator };
