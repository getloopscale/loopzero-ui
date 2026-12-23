"use client";

import { forwardRef, useId } from "react";
import type { HTMLAttributes } from "react";
import {
  BOT_FACE_COLORS,
  BOT_FACE_SHAPES,
  type BotFaceColor,
  type BotFaceLook,
  type BotFaceShape,
  botFaceFill,
} from "../../../lib/bot-face/drawing.js";
import { StillFace } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";

export interface BotFacePickerLabels {
  shape: string;
  color: string;
  shapes: Record<BotFaceShape, string>;
  colors: Record<BotFaceColor, string>;
}

const capitalized = <T extends string>(names: readonly T[]) =>
  Object.fromEntries(names.map((name) => [name, name.charAt(0).toUpperCase() + name.slice(1)])) as {
    [Name in T]: string;
  };

const DEFAULT_LABELS: BotFacePickerLabels = {
  shape: "Shape",
  color: "Color",
  shapes: capitalized(BOT_FACE_SHAPES),
  colors: capitalized(BOT_FACE_COLORS),
};

export interface BotFacePickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value: BotFaceLook;
  onChange: (look: BotFaceLook) => void;
  disabled?: boolean;
  /** Text of the groups and of each option. */
  labels?: Partial<BotFacePickerLabels>;
}

const LEGEND = "mb-2 text-body-sm text-muted-foreground";
const FOCUS =
  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background";

/** BotFacePicker: chooses the shape and the color of a bot's face. */
const BotFacePicker = forwardRef<HTMLDivElement, BotFacePickerProps>(
  ({ className, value, onChange, disabled = false, labels, ...props }, ref) => {
    const name = useId();
    const text = { ...DEFAULT_LABELS, ...labels };
    return (
      <div
        data-slot="bot-face-picker"
        ref={ref}
        className={cn("grid gap-4", disabled && "opacity-60", className)}
        {...props}
      >
        <fieldset disabled={disabled} className="min-w-0">
          <legend className={LEGEND}>{text.shape}</legend>
          <div className="flex flex-wrap gap-2">
            {BOT_FACE_SHAPES.map((shape) => (
              <label
                key={shape}
                title={text.shapes[shape]}
                className={cn(
                  "relative grid size-11 cursor-pointer place-items-center rounded-lg border transition-colors",
                  FOCUS,
                  value.shape === shape
                    ? "border-foreground bg-muted"
                    : "border-border hover:bg-muted",
                )}
              >
                <input
                  type="radio"
                  name={`${name}-shape`}
                  value={shape}
                  checked={value.shape === shape}
                  onChange={() => onChange({ ...value, shape })}
                  aria-label={text.shapes[shape]}
                  className="sr-only"
                />
                <StillFace look={{ ...value, shape }} size={32} />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={disabled} className="min-w-0">
          <legend className={LEGEND}>{text.color}</legend>
          <div className="flex flex-wrap gap-2">
            {BOT_FACE_COLORS.map((color) => (
              <label
                key={color}
                title={text.colors[color]}
                className={cn(
                  "relative grid size-8 cursor-pointer place-items-center rounded-full border-2",
                  FOCUS,
                  value.color === color
                    ? "border-foreground"
                    : "border-transparent hover:border-border",
                )}
              >
                <input
                  type="radio"
                  name={`${name}-color`}
                  value={color}
                  checked={value.color === color}
                  onChange={() => onChange({ ...value, color })}
                  aria-label={text.colors[color]}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className="size-5 rounded-full"
                  style={{ backgroundColor: botFaceFill(color) }}
                />
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    );
  },
);
BotFacePicker.displayName = "BotFacePicker";

export { BotFacePicker };
