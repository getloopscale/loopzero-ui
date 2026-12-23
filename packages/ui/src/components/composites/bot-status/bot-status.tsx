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

export interface BotStatusProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  name: string;
  /** Without it, the bot gets a stable face from its name. */
  face?: BotFaceLook;
  mood: BotFaceMood;
  /** What the bot is on, after the sentence: "Reading 12 sources". */
  detail?: string;
  /** The sentence of each mood. */
  labels?: Partial<BotStatusLabels>;
}

/** BotStatus: a bot's face with a sentence saying what it is doing, announced when it changes. */
const BotStatus = forwardRef<HTMLDivElement, BotStatusProps>(
  ({ className, name, face, mood, detail, labels, ...props }, ref) => (
    <div
      data-slot="bot-status"
      ref={ref}
      // biome-ignore lint/a11y/useSemanticElements: a live region; <output> is meant for the result of a form control
      role="status"
      className={cn("flex min-w-0 items-center gap-3 text-body-sm", className)}
      {...props}
    >
      <BotFace look={face ?? botFaceFor(name)} mood={mood} seed={name} size={32} />
      <p className="min-w-0 break-words">
        <span className={cn("font-medium", mood === "error" && "text-destructive")}>
          {(labels?.[mood] ?? DEFAULT_LABELS[mood])(name)}
        </span>
        {detail ? <span className="block text-muted-foreground">{detail}</span> : null}
      </p>
    </div>
  ),
);
BotStatus.displayName = "BotStatus";

export { BotStatus };
