"use client";

import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { type BotFaceLook, type BotFaceMood, botFaceFor } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { BotFace } from "../../primitives/bot-face/index.js";

export type BotStatusLabels = Record<BotFaceMood, (name: string) => string>;

/** `badge` fits a header or a table cell, `card` stands on its own in a page. */
export type BotStatusVariant = "line" | "badge" | "card";

const VARIANT: Record<BotStatusVariant, { root: string; face: number }> = {
  line: { root: "flex gap-3", face: 32 },
  badge: {
    root: "inline-flex max-w-full gap-1.5 rounded-full border border-border py-1 pr-3 pl-1.5",
    face: 24,
  },
  card: { root: "flex gap-4 rounded-xl border border-border bg-card p-4", face: 56 },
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
  ({ className, name, face, mood, detail, variant = "line", labels, ...props }, ref) => {
    const t = useLabels();
    const sentence = labels?.[mood]?.(name) ?? t(`botStatus.${mood}`, { name });
    const badge = variant === "badge";
    return (
      <div
        data-slot="bot-status"
        ref={ref}
        role="status"
        className={cn("text-body-sm min-w-0 items-center", VARIANT[variant].root, className)}
        {...props}
      >
        <BotFace
          look={face ?? botFaceFor(name)}
          mood={mood}
          seed={name}
          size={VARIANT[variant].face}
          className="shrink-0"
        />
        <p
          className={cn("min-w-0", badge ? "truncate" : "[overflow-wrap:anywhere]")}
          title={badge ? [sentence, detail].filter(Boolean).join(" · ") : undefined}
        >
          <span className={cn("font-medium", mood === "error" && "text-destructive")}>
            {sentence}
          </span>
          {detail ? (
            <span className={cn("text-muted-foreground", badge ? "ms-2" : "block")}>
              {badge ? " " : null}
              {detail}
            </span>
          ) : null}
        </p>
      </div>
    );
  },
);
BotStatus.displayName = "BotStatus";

export { BotStatus };
