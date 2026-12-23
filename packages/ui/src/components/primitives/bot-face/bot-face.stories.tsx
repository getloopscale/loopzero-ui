import type { Story } from "@ladle/react";
import {
  BOT_FACE_COLORS,
  BOT_FACE_SHAPES,
  BotFace,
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
