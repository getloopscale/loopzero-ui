import type { Story } from "@ladle/react";
import {
  BOT_DEPARTMENTS,
  BOT_FACE_ACTIVITIES,
  BOT_FACE_COLORS,
  BOT_FACE_EYES,
  BOT_FACE_FINISHES,
  BOT_FACE_HAIRS,
  BOT_FACE_HEADWEAR,
  BOT_FACE_ITEMS,
  BOT_FACE_SHAPES,
  BotFace,
  type BotFaceLook,
  type BotFaceMood,
  botFaceForDepartment,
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
      <figure key={mood} className="grid min-w-0 grid-cols-1 justify-items-center gap-3">
        <BotFace look={{ shape: "round", color: "blue" }} mood={mood} seed={mood} size={96} />
        <figcaption className="text-body-sm text-muted-foreground max-w-full break-words">
          {mood}
        </figcaption>
      </figure>
    ))}
  </div>
);

export const ShapesAndColors: Story = () => (
  <div className="grid gap-6">
    {BOT_FACE_SHAPES.map((shape) => (
      <div key={shape} className="flex flex-wrap items-center gap-4">
        <span className="text-body-sm text-muted-foreground w-20 break-words">{shape}</span>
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

/** The minimal style: every mood, then every shape, then busy with something. */
export const Minimal: Story = () => (
  <div className="grid gap-12">
    <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
      {MOODS.map((mood, index) => (
        <figure key={mood} className="grid min-w-0 justify-items-center gap-3">
          <BotFace
            look={{ shape: "round", color: COLOR_OF(index), style: "minimal" }}
            mood={mood}
            seed={mood}
            size={112}
            followPointer="hover"
          />
          <figcaption className="text-body-sm text-foreground">{mood}</figcaption>
        </figure>
      ))}
    </div>
    <div className="flex flex-wrap gap-5">
      {BOT_FACE_SHAPES.map((shape, index) => (
        <BotFace
          key={shape}
          look={{ shape, color: COLOR_OF(index), style: "minimal" }}
          size={56}
          seed={shape}
          followPointer="hover"
        />
      ))}
    </div>
    <div className="flex flex-wrap gap-5">
      {BOT_FACE_ACTIVITIES.map((activity, index) => (
        <BotFace
          key={activity}
          look={{
            shape: BOT_FACE_SHAPES[index] ?? "round",
            color: COLOR_OF(index),
            style: "minimal",
          }}
          activity={activity}
          size={72}
        />
      ))}
    </div>
  </div>
);

/** Move the pointer around the first row, and over a face of the second. */
export const FollowPointer: Story = () => (
  <div className="grid gap-16 p-10">
    <div className="flex flex-wrap items-end gap-10">
      <BotFace look={{ shape: "flower", color: "orange" }} size={160} followPointer />
      <BotFace look={{ shape: "round", color: "blue", hair: "wave" }} size={160} followPointer />
      <BotFace look={{ shape: "cat", color: "pink", eyes: "wide" }} size={160} followPointer />
      <BotFace
        look={{ shape: "square", color: "teal" }}
        activity="document"
        size={160}
        followPointer
      />
    </div>
    <div className="flex flex-wrap items-end gap-6">
      {BOT_FACE_SHAPES.map((shape, index) => (
        <BotFace
          key={shape}
          look={{ shape, color: COLOR_OF(index) }}
          size={56}
          still
          followPointer="hover"
        />
      ))}
    </div>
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
    <figure className="grid w-20 grid-cols-1 justify-items-center gap-2">
      <BotFace look={look} seed={name} size={64} {...(mood ? { mood } : {})} />
      <figcaption className="text-body-sm text-muted-foreground max-w-full break-words">
        {name}
      </figcaption>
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

export const Hair: Story = () => (
  <div className="grid gap-8">
    {(["idle", "happy", "waiting", "thinking", "asleep"] as const).map((mood) => (
      <div key={mood} className="flex flex-wrap gap-6">
        {BOT_FACE_HAIRS.map((hair, index) => (
          <BotFace
            key={hair}
            seed={hair}
            size={96}
            mood={mood}
            look={{
              shape: BOT_FACE_SHAPES[(index * 2) % 15] ?? "round",
              color: COLOR_OF(index),
              hair,
            }}
          />
        ))}
      </div>
    ))}
  </div>
);

/** Every hair on every shape, then the short cut that small faces get. */
export const HairOnEveryShape: Story = () => (
  <div className="grid gap-3">
    {BOT_FACE_SHAPES.map((shape, row) => (
      <div key={shape} className="flex flex-wrap items-end gap-3">
        {BOT_FACE_HAIRS.map((hair, column) => (
          <BotFace
            key={hair}
            still
            size={72}
            look={{
              shape,
              hair,
              color: COLOR_OF(row),
              eyes: BOT_FACE_EYES[column % BOT_FACE_EYES.length] ?? "oval",
              finish: BOT_FACE_FINISHES[row % BOT_FACE_FINISHES.length] ?? "flat",
            }}
          />
        ))}
        {BOT_FACE_HAIRS.map((hair) => (
          <BotFace key={hair} still size={32} look={{ shape, hair, color: COLOR_OF(row) }} />
        ))}
      </div>
    ))}
  </div>
);

/** The uniform tells the department; color, shape and hair stay the bot's own. */
export const Departments: Story = () => (
  <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-2">
    {BOT_DEPARTMENTS.map((department) => (
      <div key={department} className="flex flex-wrap items-center gap-4">
        <span className="text-body-sm text-foreground w-24 break-words capitalize">
          {department}
        </span>
        {["scout", "quill", "ringer"].map((handle) => (
          <BotFace
            key={handle}
            size={88}
            seed={handle}
            look={botFaceForDepartment(department, `${department}-${handle}`)}
          />
        ))}
        {["scout", "quill"].map((handle) => (
          <BotFace
            key={handle}
            size={40}
            still
            look={botFaceForDepartment(department, `${department}-${handle}`)}
          />
        ))}
      </div>
    ))}
  </div>
);

export const HeadwearOnEveryShape: Story = () => (
  <div className="grid gap-3">
    {BOT_FACE_SHAPES.map((shape, row) => (
      <div key={shape} className="flex flex-wrap items-end gap-4">
        {BOT_FACE_HEADWEAR.map((headwear, column) => (
          <BotFace
            key={headwear}
            still
            size={64}
            look={{
              shape,
              headwear,
              color: COLOR_OF(row),
              eyes: BOT_FACE_EYES[column % BOT_FACE_EYES.length] ?? "oval",
              finish: BOT_FACE_FINISHES[row % BOT_FACE_FINISHES.length] ?? "flat",
            }}
          />
        ))}
      </div>
    ))}
  </div>
);

/** What a bot works on, acted out in front of it, then at the size of a list. */
export const Activities: Story = () => (
  <div className="grid gap-10">
    <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
      {BOT_FACE_ACTIVITIES.map((activity, index) => (
        <figure key={activity} className="grid min-w-0 justify-items-center gap-3">
          <BotFace
            look={{ shape: BOT_FACE_SHAPES[index] ?? "round", color: COLOR_OF(index) }}
            activity={activity}
            seed={activity}
            size={128}
          />
          <figcaption className="text-body-sm text-foreground">{activity}</figcaption>
        </figure>
      ))}
    </div>
    <div className="flex flex-wrap gap-5">
      {BOT_FACE_ACTIVITIES.map((activity, index) => (
        <BotFace
          key={activity}
          look={{ shape: BOT_FACE_SHAPES[index] ?? "round", color: COLOR_OF(index) }}
          activity={activity}
          size={40}
        />
      ))}
    </div>
  </div>
);

/** Without motion each scene is still a whole picture, on every kind of head. */
export const ActivitiesAtRest: Story = () => (
  <div className="grid gap-6">
    {(
      [
        {},
        { hair: "sweep" },
        { headwear: "cap", eyes: "glasses" },
        { finish: "sticker", eyes: "wide" },
      ] satisfies Partial<BotFaceLook>[]
    ).map((look, row) => (
      <div key={JSON.stringify(look)} className="flex flex-wrap gap-4">
        {BOT_FACE_ACTIVITIES.map((activity, index) => (
          <BotFace
            key={activity}
            still
            size={88}
            activity={activity}
            look={{
              shape: BOT_FACE_SHAPES[(index + row * 4) % BOT_FACE_SHAPES.length] ?? "round",
              color: COLOR_OF(index + row),
              ...look,
            }}
          />
        ))}
      </div>
    ))}
  </div>
);
