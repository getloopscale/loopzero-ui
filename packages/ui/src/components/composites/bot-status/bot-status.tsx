import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { type BotFaceLook, type BotFaceMood, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { BotFace } from "../../primitives/bot-face/index.js";

export type BotStatusLabels = Record<BotFaceMood, (name: string) => string>;

const DEFAULT_LABELS: BotStatusLabels = {
  idle: (name) => `${name} is ready`,
  listening: (name) => `${name} is listening`,
  thinking: (name) => `${name} is thinking`,
  writing: (name) => `${name} is writing`,
  waiting: (name) => `${name} is waiting for you`,
  happy: (name) => `${name} is done`,
  error: (name) => `${name} ran into a problem`,
  asleep: (name) => `${name} is off`,
};

/** `badge` fits a header or a table cell, `card` stands on its own in a page. */
export type BotStatusVariant = "line" | "badge" | "card";

const VARIANT: Record<BotStatusVariant, { root: string; face: number }> = {
  line: { root: "flex gap-3", face: 32 },
  badge: {
    root: "inline-flex max-w-full gap-1.5 rounded-full border border-border py-1 pr-3 pl-1.5",
    face: 24,
  },
  card: { root: "flex gap-4 rounded-lg border border-border bg-card p-4", face: 56 },
};

export interface BotStatusProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  name: string;
  /** Without it, the bot gets a stable face from its name. */
  face?: BotFaceLook;
  mood: BotFaceMood;
  /** What the bot is on, after the sentence: "Reading 12 sources". */
  detail?: string;
  /** Default `line`. */
  variant?: BotStatusVariant;
  /** The sentence of each mood. */
  labels?: Partial<BotStatusLabels>;
}

/** BotStatus: a bot's face with a sentence saying what it is doing, announced when it changes. */
const BotStatus = forwardRef<HTMLDivElement, BotStatusProps>(
  ({ className, name, face, mood, detail, variant = "line", labels, ...props }, ref) => (
    <div
      data-slot="bot-status"
      ref={ref}
      // biome-ignore lint/a11y/useSemanticElements: a live region; <output> is meant for the result of a form control
      role="status"
      className={cn("min-w-0 items-center text-body-sm", VARIANT[variant].root, className)}
      {...props}
    >
      <BotFace
        look={face ?? botFaceFor(name)}
        mood={mood}
        seed={name}
        size={VARIANT[variant].face}
        className="shrink-0"
      />
      <p className={cn("min-w-0", variant === "badge" ? "truncate" : "break-words")}>
        <span className={cn("font-medium", mood === "error" && "text-destructive")}>
          {(labels?.[mood] ?? DEFAULT_LABELS[mood])(name)}
        </span>
        {detail ? (
          <span className={cn("text-muted-foreground", variant !== "badge" && "block")}>
            {variant === "badge" ? ` · ${detail}` : detail}
          </span>
        ) : null}
      </p>
    </div>
  ),
);
BotStatus.displayName = "BotStatus";

export { BotStatus };
