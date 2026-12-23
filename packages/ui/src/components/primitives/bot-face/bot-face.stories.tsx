import type { Story } from "@ladle/react";
import {
  BOT_FACE_COLORS,
  BOT_FACE_EYES,
  BOT_FACE_FINISHES,
  BOT_FACE_ITEMS,
  BOT_FACE_SHAPES,
  BotFace,
  type BotFaceLook,
  type BotFaceMood,
  botFaceSvg,
} from "./index.js";

export default { title: "Primitives / Bot / BotFace" };

const MOODS: BotFaceMood[] = [
  "idle",
  "listening",
  "thinking",
  "writing",
  "waiting",
  "happy",
  "error",
  "asleep",
];

export const Moods: Story = () => (
  <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
    {MOODS.map((mood) => (
      <figure key={mood} className="grid justify-items-center gap-3">
        <BotFace look={{ shape: "round", color: "blue" }} mood={mood} seed={mood} size={96} />
        <figcaption className="text-body-sm text-muted-foreground">{mood}</figcaption>
      </figure>
    ))}
  </div>
);

export const ShapesAndColors: Story = () => (
  <div className="grid gap-6">
    {BOT_FACE_SHAPES.map((shape) => (
      <div key={shape} className="flex flex-wrap items-center gap-4">
        <span className="w-20 text-body-sm text-muted-foreground">{shape}</span>
        {BOT_FACE_COLORS.map((color) => (
          <BotFace key={color} look={{ shape, color }} seed={`${shape}-${color}`} size={48} />
        ))}
      </div>
    ))}
  </div>
);

export const Sizes: Story = () => (
  <div className="flex flex-wrap items-end gap-6">
    {[18, 24, 32, 48, 72, 112].map((size) => (
      <BotFace key={size} look={{ shape: "hexagon", color: "violet" }} size={size} followPointer />
    ))}
  </div>
);

/** The same drawing as a file: what `botFaceSvg` returns, shown as a picture. */
export const AsPicture: Story = () => (
  <div className="flex flex-wrap gap-6">
    {BOT_FACE_SHAPES.map((shape) => (
      <img
        key={shape}
        alt={`${shape} face`}
        width={64}
        height={64}
        className="rounded-lg"
        src={`data:image/svg+xml,${encodeURIComponent(
          botFaceSvg({ shape, color: "teal" }, { background: "#F4F4F6" }),
        )}`}
      />
    ))}
  </div>
);

const COLOR_OF = (index: number) => BOT_FACE_COLORS[index % BOT_FACE_COLORS.length] ?? "blue";

function Named({ name, look, mood }: { name: string; look: BotFaceLook; mood?: BotFaceMood }) {
  return (
    <figure className="grid w-20 justify-items-center gap-2">
      <BotFace look={look} seed={name} size={64} {...(mood ? { mood } : {})} />
      <figcaption className="text-body-sm text-muted-foreground">{name}</figcaption>
    </figure>
  );
}

export const Eyes: Story = () => (
  <div className="grid gap-6">
    {(["idle", "happy", "error", "asleep"] as const).map((mood) => (
      <div key={mood} className="flex flex-wrap gap-4">
        {BOT_FACE_EYES.map((eyes) => (
          <Named
            key={eyes}
            name={eyes}
            mood={mood}
            look={{ shape: "pebble", color: "teal", eyes }}
          />
        ))}
      </div>
    ))}
  </div>
);

/** What a bot holds tells its job before its name is read. */
export const Items: Story = () => (
  <div className="flex flex-wrap gap-4">
    {BOT_FACE_ITEMS.map((item, index) => (
      <Named
        key={item}
        name={item}
        look={{ shape: BOT_FACE_SHAPES[index + 7] ?? "round", color: COLOR_OF(index), item }}
      />
    ))}
  </div>
);

export const Finishes: Story = () => (
  <div className="grid gap-6">
    {BOT_FACE_FINISHES.map((finish) => (
      <div key={finish} className="flex flex-wrap gap-4">
        {BOT_FACE_SHAPES.map((shape, index) => (
          <Named key={shape} name={shape} look={{ shape, color: COLOR_OF(index), finish }} />
        ))}
      </div>
    ))}
  </div>
);

/** Every shape with every item: nothing held may cover an eye or the mouth. */
export const ItemsOnEveryShape: Story = () => (
  <div className="grid gap-4">
    {BOT_FACE_SHAPES.map((shape, row) => (
      <div key={shape} className="flex flex-wrap gap-4">
        {BOT_FACE_ITEMS.map((item, column) => (
          <BotFace
            key={item}
            size={56}
            still
            look={{
              shape,
              item,
              color: COLOR_OF(row),
              eyes: BOT_FACE_EYES[column % BOT_FACE_EYES.length] ?? "oval",
            }}
          />
        ))}
      </div>
    ))}
  </div>
);
