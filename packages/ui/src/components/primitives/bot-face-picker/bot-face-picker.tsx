"use client";

import type { HTMLAttributes } from "react";
import { forwardRef, useId } from "react";
import {
  BOT_FACE_COLORS,
  BOT_FACE_EYES,
  BOT_FACE_FINISHES,
  BOT_FACE_HAIRS,
  BOT_FACE_ITEMS,
  BOT_FACE_SHAPES,
  BOT_FACE_STYLES,
  type BotFaceColor,
  type BotFaceEyes,
  type BotFaceFinish,
  type BotFaceHair,
  type BotFaceItem,
  type BotFaceLook,
  type BotFaceShape,
  type BotFaceStyle,
  botFaceFill,
  botFaceHairColor,
} from "../../../lib/bot-face/drawing.js";
import {
  BOT_FACE_HEADWEAR,
  type BotFaceHeadwear,
  coversHair,
} from "../../../lib/bot-face/headwear.js";
import { StillFace } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export interface BotFacePickerLabels {
  style: string;
  shape: string;
  color: string;
  hair: string;
  noHair: string;
  hairColor: string;
  headwear: string;
  noHeadwear: string;
  /** Opens the headwear, the eyes, the item and the finish. */
  more: string;
  eyes: string;
  item: string;
  finish: string;
  noItem: string;
  /** Names of the options. One left out keeps the name of the `I18nProvider`, English without one. */
  styles: Partial<Record<BotFaceStyle, string>>;
  shapes: Partial<Record<BotFaceShape, string>>;
  colors: Partial<Record<BotFaceColor, string>>;
  hairs: Partial<Record<BotFaceHair, string>>;
  headwears: Partial<Record<BotFaceHeadwear, string>>;
  eyeStyles: Partial<Record<BotFaceEyes, string>>;
  items: Partial<Record<BotFaceItem, string>>;
  finishes: Partial<Record<BotFaceFinish, string>>;
}

type Translate = ReturnType<typeof useLabels>;

const EYES_KEY = {
  oval: "botFacePicker.eyes.oval",
  bar: "botFacePicker.eyes.bar",
  wide: "botFacePicker.eyes.wide",
  one: "botFacePicker.eyes.single",
  visor: "botFacePicker.eyes.visor",
  glasses: "botFacePicker.eyes.glasses",
} as const satisfies Record<BotFaceEyes, MessageKey>;

/** The name of each option: the app's own, or the one of the catalogue. */
const namesOf = <T extends string>(
  ids: readonly T[],
  nameOf: (id: T) => string,
  own: Partial<Record<T, string>> | undefined,
) => Object.fromEntries(ids.map((id) => [id, own?.[id] ?? nameOf(id)])) as Record<T, string>;

const defaultLabels = (t: Translate) => ({
  style: t("botFacePicker.style"),
  shape: t("botFacePicker.shape"),
  color: t("botFacePicker.color"),
  hair: t("botFacePicker.hair"),
  noHair: t("botFacePicker.noHair"),
  hairColor: t("botFacePicker.hairColor"),
  headwear: t("botFacePicker.headwear"),
  noHeadwear: t("botFacePicker.noHeadwear"),
  more: t("botFacePicker.more"),
  eyes: t("botFacePicker.eyes"),
  item: t("botFacePicker.item"),
  finish: t("botFacePicker.finish"),
  noItem: t("botFacePicker.noItem"),
});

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

const ENABLED = "has-[:enabled]:cursor-pointer has-[:disabled]:cursor-not-allowed";

interface FaceOption {
  id: string;
  label: string;
  /** The face this option chooses. */
  look: BotFaceLook;
  /** What its tile draws, when the whole face would hide the difference. Default `look`. */
  preview?: BotFaceLook;
}

function FaceOptions({
  legend,
  name,
  options,
  selected,
  onChange,
}: {
  legend: string;
  name: string;
  options: FaceOption[];
  selected: string;
  onChange: (look: BotFaceLook) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={LEGEND}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ id, label, look, preview = look }) => (
          <label
            key={id}
            title={label}
            className={cn(
              "relative grid size-11 place-items-center rounded-lg border transition-colors",
              ENABLED,
              FOCUS,
              id === selected
                ? "border-foreground bg-muted"
                : "border-border has-[:enabled]:hover:bg-muted",
            )}
          >
            <input
              type="radio"
              name={name}
              value={id}
              checked={id === selected}
              onChange={() => onChange(look)}
              aria-label={label}
              className="sr-only"
            />
            <StillFace look={preview} size={36} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ColorOptions({
  legend,
  name,
  names,
  selected,
  onChange,
}: {
  legend: string;
  name: string;
  names: Record<BotFaceColor, string>;
  selected: BotFaceColor;
  onChange: (color: BotFaceColor) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={LEGEND}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {BOT_FACE_COLORS.map((color) => (
          <label
            key={color}
            title={names[color]}
            className={cn(
              "relative grid size-8 place-items-center rounded-full border-2",
              ENABLED,
              FOCUS,
              color === selected
                ? "border-foreground"
                : "has-[:enabled]:hover:border-border border-transparent",
            )}
          >
            <input
              type="radio"
              name={name}
              value={color}
              checked={color === selected}
              onChange={() => onChange(color)}
              aria-label={names[color]}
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
  );
}

/**
 * BotFacePicker: chooses the face of a bot. Style, shape, color and hair are in view; the eyes, what the bot holds
 * and the finish open under "More options".
 */
const BotFacePicker = forwardRef<HTMLDivElement, BotFacePickerProps>(
  ({ className, value, onChange, disabled = false, labels, ...props }, ref) => {
    const name = useId();
    const t = useLabels();
    const text = { ...defaultLabels(t), ...labels };
    const styles = namesOf(BOT_FACE_STYLES, (id) => t(`botFacePicker.style.${id}`), labels?.styles);
    const shapes = namesOf(BOT_FACE_SHAPES, (id) => t(`botFacePicker.shape.${id}`), labels?.shapes);
    const colors = namesOf(BOT_FACE_COLORS, (id) => t(`botFacePicker.color.${id}`), labels?.colors);
    const hairs = namesOf(BOT_FACE_HAIRS, (id) => t(`botFacePicker.hair.${id}`), labels?.hairs);
    const headwears = namesOf(
      BOT_FACE_HEADWEAR,
      (id) => t(`botFacePicker.headwear.${id}`),
      labels?.headwears,
    );
    const eyeStyles = namesOf(BOT_FACE_EYES, (id) => t(EYES_KEY[id]), labels?.eyeStyles);
    const items = namesOf(BOT_FACE_ITEMS, (id) => t(`botFacePicker.item.${id}`), labels?.items);
    const finishes = namesOf(
      BOT_FACE_FINISHES,
      (id) => t(`botFacePicker.finish.${id}`),
      labels?.finishes,
    );
    const { item: _held, ...emptyHanded } = value;
    const { hair: _hair, hairColor: _hairColor, ...bald } = value;
    const { item: _item, headwear: _headwear, ...plain } = bald;
    const { headwear: _worn, ...bareheaded } = value;
    // Hair picked under a hat that hides it would seem to do nothing, so the hat comes off.
    const withHair = coversHair(value.headwear) ? bareheaded : value;
    return (
      <div
        data-slot="bot-face-picker"
        ref={ref}
        className={cn("min-w-0 [overflow-wrap:anywhere]", disabled && "opacity-60", className)}
        {...props}
      >
        <fieldset disabled={disabled} className="grid min-w-0 grid-cols-1 gap-4">
          <FaceOptions
            legend={text.style}
            name={`${name}-style`}
            selected={value.style ?? "character"}
            onChange={onChange}
            options={BOT_FACE_STYLES.map((style) => ({
              id: style,
              label: styles[style],
              look: { ...value, style },
              preview: { ...plain, style },
            }))}
          />
          <FaceOptions
            legend={text.shape}
            name={`${name}-shape`}
            selected={value.shape}
            onChange={onChange}
            options={BOT_FACE_SHAPES.map((shape) => ({
              id: shape,
              label: shapes[shape],
              look: { ...value, shape },
              preview: { ...plain, shape },
            }))}
          />
          <ColorOptions
            legend={text.color}
            name={`${name}-color`}
            names={colors}
            selected={value.color}
            onChange={(color) => onChange({ ...value, color })}
          />
          <FaceOptions
            legend={text.hair}
            name={`${name}-hair`}
            selected={value.hair ?? "none"}
            onChange={onChange}
            options={[
              { id: "none", label: text.noHair, look: bald, preview: plain },
              ...BOT_FACE_HAIRS.map((hair) => ({
                id: hair,
                label: hairs[hair],
                look: { ...withHair, hair },
                preview: { ...plain, hairColor: value.hairColor, hair },
              })),
            ]}
          />
          {value.hair ? (
            <ColorOptions
              legend={text.hairColor}
              name={`${name}-hair-color`}
              names={colors}
              selected={botFaceHairColor(value)}
              onChange={(hairColor) => onChange({ ...value, hairColor })}
            />
          ) : null}
          <details className="min-w-0">
            <summary className="text-body-sm text-foreground focus-visible:ring-ring w-fit cursor-pointer rounded-sm py-1 focus-visible:ring-2 focus-visible:outline-none">
              {text.more}
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-4">
              <FaceOptions
                legend={text.headwear}
                name={`${name}-headwear`}
                selected={value.headwear ?? "none"}
                onChange={onChange}
                options={[
                  { id: "none", label: text.noHeadwear, look: bareheaded, preview: plain },
                  ...BOT_FACE_HEADWEAR.map((headwear) => ({
                    id: headwear,
                    label: headwears[headwear],
                    look: { ...value, headwear },
                    preview: { ...plain, headwear },
                  })),
                ]}
              />
              <FaceOptions
                legend={text.eyes}
                name={`${name}-eyes`}
                selected={value.eyes ?? (value.style === "minimal" ? "bar" : "oval")}
                onChange={onChange}
                options={BOT_FACE_EYES.map((eyes) => ({
                  id: eyes,
                  label: eyeStyles[eyes],
                  look: { ...value, eyes },
                }))}
              />
              <FaceOptions
                legend={text.item}
                name={`${name}-item`}
                selected={value.item ?? "none"}
                onChange={onChange}
                options={[
                  { id: "none", label: text.noItem, look: emptyHanded },
                  ...BOT_FACE_ITEMS.map((item) => ({
                    id: item,
                    label: items[item],
                    look: { ...value, item },
                  })),
                ]}
              />
              <FaceOptions
                legend={text.finish}
                name={`${name}-finish`}
                selected={value.finish ?? "flat"}
                onChange={onChange}
                options={BOT_FACE_FINISHES.map((finish) => ({
                  id: finish,
                  label: finishes[finish],
                  look: { ...value, finish },
                }))}
              />
            </div>
          </details>
        </fieldset>
      </div>
    );
  },
);
BotFacePicker.displayName = "BotFacePicker";

export { BotFacePicker };
