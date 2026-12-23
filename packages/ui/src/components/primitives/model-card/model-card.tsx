import { CalendarDays, Eye, GitBranch, Image, Sparkles, Wrench } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { LabelText, NumberText } from "../../../lib/i18n/label-text.client.js";
import type { IconComponent } from "../../../lib/types.js";

export interface ModelCapabilityFlag {
  id: string;
  label: string;
  icon?: IconComponent;
  enabled: boolean;
}

export interface ModelInfo {
  id: string;
  /** Display name (e.g. "Opus 4.7"). */
  name: string;
  /** Vendor (Anthropic, OpenAI, …). */
  vendor: string;
  /** Optional tag (default, fast, smart, beta). */
  tag?: ReactNode;
  /** Total context window in tokens. */
  contextWindow: number;
  /** Max output tokens per turn. */
  maxOutput: number;
  /** USD per million input tokens. */
  pricePerMInput?: number;
  /** USD per million output tokens. */
  pricePerMOutput?: number;
  /** Knowledge cutoff date label (e.g. "Jan 2026"). */
  cutoff?: string;
  /** Capability flags shown as chips. */
  capabilities?: ModelCapabilityFlag[];
  /** Short description / positioning. */
  description?: ReactNode;
}

/** The labels of `modelCapabilityPresets`, by preset id. */
const PRESET_LABELS: Record<string, { en: string; key: MessageKey } | undefined> = {
  vision: { en: "Vision", key: "modelCard.vision" },
  tools: { en: "Tool use", key: "modelCard.tools" },
  reasoning: { en: "Reasoning", key: "modelCard.reasoning" },
  ft: { en: "Fine-tuning", key: "modelCard.fineTuning" },
  multimodal: { en: "Multimodal", key: "modelCard.multimodal" },
};

function Tokens({ count }: { count: number }) {
  const [value, suffix, maximumFractionDigits] =
    count >= 1_000_000
      ? [count / 1_000_000, "M", 1]
      : count >= 1_000
        ? [count / 1_000, "k", 0]
        : [count, "", 0];
  const amount = { value, suffix, maximumFractionDigits, useGrouping: false };
  return <LabelText id="modelCard.tokens" params={{ amount }} />;
}

function Dollars({ amount }: { amount: number }) {
  const digits = amount >= 100 ? 0 : amount >= 1 ? 2 : 3;
  return (
    <NumberText
      value={amount}
      style="currency"
      currency="USD"
      minimumFractionDigits={digits}
      maximumFractionDigits={digits}
      useGrouping={false}
    />
  );
}

interface ModelCardProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  model: ModelInfo;
  /** Render as the currently-selected variant (brand-color ring). */
  selected?: boolean;
  /** Fires when user clicks to select. */
  onSelect?: (id: string) => void;
}

/**
 * ModelCard — full info on a model: vendor, context, output cap, pricing,
 * capabilities, knowledge cutoff. Used in the "switch model" surface.
 */
const ModelCard = forwardRef<HTMLElement, ModelCardProps>(
  ({ className, model, selected, onSelect, ...props }, ref) => {
    return (
      <article
        data-slot="model-card"
        ref={ref}
        // Outlines, not rings: the shadow token is `none`, and
        // Tailwind puts it in the same box-shadow list as the ring, which
        // voids both.
        className={cn(
          "border-border bg-card relative grid grid-cols-1 content-start gap-3 rounded-xl border p-4 text-left [overflow-wrap:anywhere]",
          "duration-base ease-out-soft transition-[border-color,box-shadow]",
          selected
            ? "border-primary shadow-glow [outline:1px_solid_var(--primary)]"
            : onSelect
              ? "hover:border-primary/40 hover:shadow-sm"
              : "",
          "has-[[data-model-select]:focus-visible]:[outline:2px_solid_var(--ring)] has-[[data-model-select]:focus-visible]:outline-offset-2",
          className,
        )}
        aria-current={selected && !onSelect ? true : undefined}
        {...props}
      >
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="min-w-0 flex-1 basis-32">
            <h4 className="font-display text-title-md tracking-tight">
              {onSelect ? (
                // The button covers the whole card, so a click anywhere on it still selects.
                <button
                  type="button"
                  data-model-select=""
                  aria-pressed={!!selected}
                  onClick={() => onSelect(model.id)}
                  className="cursor-pointer text-left [overflow-wrap:anywhere] after:absolute after:inset-0 focus-visible:outline-none"
                >
                  {model.name}
                </button>
              ) : (
                model.name
              )}
            </h4>
            <p className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
              {model.vendor}
            </p>
          </div>
          {model.tag ? (
            <span className="bg-accent text-accent-foreground text-label inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono uppercase">
              {typeof model.tag === "string" && model.tag.toLowerCase() === "smart" ? (
                <Sparkles className="size-3 shrink-0" aria-hidden="true" />
              ) : null}
              {model.tag}
            </span>
          ) : null}
        </header>

        {model.description ? (
          <p className="text-body-sm text-muted-foreground">{model.description}</p>
        ) : null}

        <dl className="border-border/30 grid grid-cols-2 gap-3 border-t pt-3 font-mono">
          <div className="grid gap-0.5">
            <dt className="text-label-caps text-muted-foreground tracking-wider uppercase">
              <LabelText id="modelCard.context" />
            </dt>
            <dd className="text-body-sm font-medium tabular-nums">
              <Tokens count={model.contextWindow} />
            </dd>
          </div>
          <div className="grid gap-0.5">
            <dt className="text-label-caps text-muted-foreground tracking-wider uppercase">
              <LabelText id="modelCard.maxOutput" />
            </dt>
            <dd className="text-body-sm font-medium tabular-nums">
              <Tokens count={model.maxOutput} />
            </dd>
          </div>
          {model.pricePerMInput !== undefined ? (
            <div className="grid gap-0.5">
              <dt className="text-label-caps text-muted-foreground tracking-wider uppercase">
                <LabelText id="modelCard.input" />
              </dt>
              <dd className="text-body-sm font-medium tabular-nums">
                <Dollars amount={model.pricePerMInput} />{" "}
                <span className="text-muted-foreground">
                  <LabelText id="modelCard.perMillion" />
                </span>
              </dd>
            </div>
          ) : null}
          {model.pricePerMOutput !== undefined ? (
            <div className="grid gap-0.5">
              <dt className="text-label-caps text-muted-foreground tracking-wider uppercase">
                <LabelText id="modelCard.output" />
              </dt>
              <dd className="text-body-sm font-medium tabular-nums">
                <Dollars amount={model.pricePerMOutput} />{" "}
                <span className="text-muted-foreground">
                  <LabelText id="modelCard.perMillion" />
                </span>
              </dd>
            </div>
          ) : null}
        </dl>

        {model.capabilities && model.capabilities.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {model.capabilities.map((cap) => {
              const Icon = cap.icon ?? Wrench;
              const preset = PRESET_LABELS[cap.id];
              return (
                <span
                  key={cap.id}
                  className={cn(
                    "text-label inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono",
                    cap.enabled
                      ? "border-success/40 text-success"
                      : "bg-muted text-muted-foreground border-transparent",
                  )}
                >
                  <Icon className="size-3 shrink-0" aria-hidden="true" />
                  <span className={cap.enabled ? undefined : "line-through"}>
                    {/* A label of the app's own wins over the translated preset. */}
                    {preset?.en === cap.label ? <LabelText id={preset.key} /> : cap.label}
                  </span>
                  {cap.enabled ? null : (
                    <span className="sr-only">
                      <LabelText id="modelCard.unsupported" />
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        ) : null}

        {model.cutoff ? (
          <p className="text-label text-muted-foreground flex items-center gap-1 font-mono">
            <CalendarDays className="size-3 shrink-0" aria-hidden="true" />{" "}
            <span className="min-w-0">
              <LabelText id="modelCard.cutoff" params={{ date: model.cutoff }} />
            </span>
          </p>
        ) : null}
      </article>
    );
  },
);
ModelCard.displayName = "ModelCard";

/** Pre-canned capability flags. */
export const modelCapabilityPresets = {
  vision: { id: "vision", label: "Vision", icon: Image as IconComponent } as const,
  tools: { id: "tools", label: "Tool use", icon: Wrench } as const,
  reasoning: { id: "reasoning", label: "Reasoning", icon: Sparkles } as const,
  fineTuning: { id: "ft", label: "Fine-tuning", icon: GitBranch } as const,
  multimodal: { id: "multimodal", label: "Multimodal", icon: Eye } as const,
};

export { ModelCard };
