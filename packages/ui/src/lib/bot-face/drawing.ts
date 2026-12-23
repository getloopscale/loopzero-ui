/**
 * The drawing of a bot's face, shared by the React components and by `botFaceSvg`, so the picture a
 * chat app shows is the face the screen draws. Paths sit on a 64 by 64 box.
 */

const SHAPES = {
  round: {
    body: "M10 38a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z",
    crest: "M29 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",
    accent: "M32 16V9",
    eyeY: 37,
  },
  square: {
    body: "M24 14h16a14 14 0 0 1 14 14v16a14 14 0 0 1 -14 14h-16a14 14 0 0 1 -14 -14v-16a14 14 0 0 1 14 -14Z",
    crest: "",
    accent: "M15 27c11 -6 23 -6 34 0",
    eyeY: 39,
  },
  diamond: {
    body: "M32 12L53 36L32 59L11 36Z",
    crest: "M32 1L36 9L28 9Z",
    accent: "",
    eyeY: 37,
  },
  drop: {
    body: "M32 7C42 20 54 29 54 40A22 22 0 0 1 10 40C10 29 22 20 32 7Z",
    crest: "",
    accent: "M32 7c3 -3 8 -4 12 -2",
    eyeY: 40,
  },
  pixel: {
    body: "M18 14h28v6h6v32h-6v6h-28v-6h-6v-32h6Z",
    crest: "M51 4h5v5h-5Z M57 11h3v3h-3Z",
    accent: "",
    eyeY: 37,
  },
  hexagon: {
    body: "M32 12L53 24L53 47L32 59L11 47L11 24Z",
    crest: "",
    accent: "M21 16L15 7 M43 16L49 7",
    eyeY: 37,
  },
  dome: { body: "M10 57v-19a22 22 0 0 1 44 0v19Z", crest: "", accent: "M32 30L40 23", eyeY: 44 },
} as const;

/** Each color, with the darker line drawn on it. */
const COLORS = {
  blue: { fill: "#4C8DFF", line: "#2F5FBF" },
  teal: { fill: "#2BB8A6", line: "#17786C" },
  amber: { fill: "#F2A93B", line: "#A96F17" },
  violet: { fill: "#9B7BFF", line: "#6447C9" },
  pink: { fill: "#FF6FA8", line: "#B83A6D" },
  orange: { fill: "#FF8A3D", line: "#B5551A" },
  green: { fill: "#59C36A", line: "#2F8A3E" },
  yellow: { fill: "#E5C640", line: "#9C8418" },
  sky: { fill: "#5BC8E8", line: "#2A8AA6" },
  plum: { fill: "#C77DDB", line: "#8A4A9C" },
} as const;

const ASLEEP = { fill: "#85858F", line: "#5A5A63" };
const INK = "#141416";

export type BotFaceShape = keyof typeof SHAPES;
export type BotFaceColor = keyof typeof COLORS;

/** The shapes a face can take, in the order a picker shows them. */
export const BOT_FACE_SHAPES = Object.keys(SHAPES) as readonly BotFaceShape[];
/** The colors a face can take, in the order a picker shows them. */
export const BOT_FACE_COLORS = Object.keys(COLORS) as readonly BotFaceColor[];

/** What identifies a bot's face. Plain data, safe to store. */
export interface BotFaceLook {
  shape: BotFaceShape;
  color: BotFaceColor;
  /** Draws the antenna, needle or crest of the shape. Default true. */
  accessory?: boolean;
}

/**
 * What the bot is doing. `waiting` asks for the person's answer, `error` is a run that failed and
 * `asleep` is a bot that is turned off.
 */
export type BotFaceMood =
  | "idle"
  | "listening"
  | "thinking"
  | "writing"
  | "waiting"
  | "happy"
  | "error"
  | "asleep";

/** The hex value of a color, for a swatch. */
export function botFaceFill(color: BotFaceColor): string {
  return COLORS[color].fill;
}

/** A stable small number from a text. */
export function hashText(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash;
}

/** A face for a bot nobody picked one for: the same handle always gets the same face. */
export function botFaceFor(handle: string): BotFaceLook {
  const hash = hashText(handle);
  return {
    shape: BOT_FACE_SHAPES[hash % BOT_FACE_SHAPES.length] as BotFaceShape,
    color: BOT_FACE_COLORS[(hash >>> 8) % BOT_FACE_COLORS.length] as BotFaceColor,
  };
}

export interface FacePath {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface FaceDrawing {
  /** Head, crest and accent. */
  head: FacePath[];
  /** The part that blinks. */
  eyes: FacePath[];
  mouth: FacePath[];
  /** Colors in use, for what a mood draws around the head. */
  fill: string;
  line: string;
}

const EYES_X = [25, 39] as const;

function eyesFor(mood: BotFaceMood, y: number): FacePath[] {
  const line = (d: string): FacePath => ({ d, stroke: INK, strokeWidth: 3 });
  switch (mood) {
    case "asleep":
      return [line(`M21 ${y}h7 M36 ${y}h7`)];
    case "happy":
      return [line(`M21.5 ${y + 1}q3.5 -5 7 0 M35.5 ${y + 1}q3.5 -5 7 0`)];
    case "error":
      return [line(EYES_X.map((x) => `M${x - 3} ${y - 3}l6 6 M${x + 3} ${y - 3}l-6 6`).join(" "))];
    default:
      return [
        {
          d: EYES_X.map((x) => `M${x - 3.8} ${y}a3.8 4.8 0 1 0 7.6 0a3.8 4.8 0 1 0 -7.6 0Z`).join(
            " ",
          ),
          fill: INK,
        },
        {
          d: EYES_X.map(
            (x) => `M${x + 0.2} ${y - 2}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z`,
          ).join(" "),
          fill: "#FFFFFF",
        },
      ];
  }
}

function mouthFor(mood: BotFaceMood, y: number): FacePath[] {
  const line = (d: string): FacePath[] => [{ d, stroke: INK, strokeWidth: 2.4 }];
  switch (mood) {
    case "asleep":
      return [];
    case "thinking":
      return line(`M30 ${y + 8}h4`);
    case "error":
      return line(`M28.5 ${y + 10}q3.5 -3 7 0`);
    case "waiting":
      return [{ d: `M29.8 ${y + 8.5}a2.2 2.4 0 1 0 4.4 0a2.2 2.4 0 1 0 -4.4 0Z`, fill: INK }];
    default:
      return line(`M28.5 ${y + 7}q3.5 3 7 0`);
  }
}

export function drawFace(look: BotFaceLook, mood: BotFaceMood = "idle"): FaceDrawing {
  const shape = SHAPES[look.shape];
  const { fill, line } = mood === "asleep" ? ASLEEP : COLORS[look.color];
  const head: FacePath[] = [{ d: shape.body, fill, stroke: fill, strokeWidth: 4 }];
  if (look.accessory !== false) {
    if (shape.crest) head.push({ d: shape.crest, fill, stroke: fill, strokeWidth: 2 });
    if (shape.accent) head.push({ d: shape.accent, stroke: line, strokeWidth: 3 });
  }
  return {
    head,
    eyes: eyesFor(mood, shape.eyeY),
    mouth: mouthFor(mood, shape.eyeY),
    fill,
    line,
  };
}

/** The box every face is drawn in, with room for the crest. */
export const FACE_VIEW_BOX = "-4 -8 72 72";

export interface BotFaceSvgOptions {
  mood?: BotFaceMood;
  /** Width and height in pixels. Default 256. */
  size?: number;
  /** A CSS color behind the face, for apps that crop the picture. Transparent by default. */
  background?: string;
}

const escapeAttribute = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * The face at rest as SVG text, for places React does not reach: rasterize it on the server for the
 * picture a chat app shows beside each message, or serve it as a file.
 */
export function botFaceSvg(
  look: BotFaceLook,
  { mood = "idle", size = 256, background }: BotFaceSvgOptions = {},
): string {
  const { head, eyes, mouth } = drawFace(look, mood);
  const paths = [...head, ...eyes, ...mouth].map(
    ({ d, fill = "none", stroke, strokeWidth }) =>
      `<path d="${d}" fill="${fill}"${
        stroke
          ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"`
          : ""
      }/>`,
  );
  const backdrop = background
    ? `<rect x="-4" y="-8" width="72" height="72" fill="${escapeAttribute(background)}"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${FACE_VIEW_BOX}" width="${size}" height="${size}">${backdrop}${paths.join("")}</svg>`;
}
