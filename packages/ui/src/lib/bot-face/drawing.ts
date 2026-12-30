/**
 * The drawing of a bot's face, shared by the React components and by `botFaceSvg`, so the picture a
 * chat app shows is the face the screen draws. Paths sit on a 64 by 64 box.
 */

import { BOT_FACE_HEADWEAR, type BotFaceHeadwear, coversHair, headwearPaths } from "./headwear.js";

/**
 * `eyeY` is the height of the eyes and `light` the corner a shaded face is lit from. `clearEyeY` is
 * the height for large eyes, hair or a held item, on a shape whose eyes sit too low for them.
 * `hairWidth` fits the hair to the forehead, and `ears` is how far from the middle the ears of a face
 * with hair sit, 0 for a shape that has none.
 */
const SHAPES = {
  round: {
    body: "M10 38a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z",
    crest: "M29 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",
    accent: "M32 16V9",
    eyeY: 37,
    light: [17, 23],
    hairWidth: 1,
    ears: 22,
  },
  square: {
    body: "M24 14h16a14 14 0 0 1 14 14v16a14 14 0 0 1 -14 14h-16a14 14 0 0 1 -14 -14v-16a14 14 0 0 1 14 -14Z",
    underHat:
      "M10 34C10 22 20 18 32 18C44 18 54 22 54 34v10a14 14 0 0 1 -14 14h-16a14 14 0 0 1 -14 -14Z",
    crest: "",
    accent: "M15 27c11 -6 23 -6 34 0",
    eyeY: 39,
    light: [15, 19],
    hairWidth: 1,
    ears: 22,
  },
  diamond: {
    body: "M32 12L53 36L32 59L11 36Z",
    crest: "M32 1L36 9L28 9Z",
    accent: "",
    eyeY: 37,
    light: [22, 24],
    hairWidth: 0.76,
    ears: 20,
  },
  drop: {
    body: "M32 7C42 20 54 29 54 40A22 22 0 0 1 10 40C10 29 22 20 32 7Z",
    underHat: "M10 40a22 22 0 0 1 44 0a22 22 0 0 1 -44 0Z",
    crest: "",
    accent: "M32 7c3 -3 8 -4 12 -2",
    eyeY: 40,
    light: [20, 26],
    hairWidth: 0.88,
    ears: 22,
  },
  pixel: {
    body: "M18 14h28v6h6v32h-6v6h-28v-6h-6v-32h6Z",
    underHat: "M12 34C12 22 20 18 32 18C44 18 52 22 52 34v18h-6v6h-28v-6h-6Z",
    crest: "M51 4h5v5h-5Z M57 11h3v3h-3Z",
    accent: "",
    eyeY: 37,
    light: [14, 20],
    hairWidth: 1,
    ears: 20,
  },
  hexagon: {
    body: "M32 12L53 24L53 47L32 59L11 47L11 24Z",
    crest: "",
    accent: "M21 16L15 7 M43 16L49 7",
    eyeY: 37,
    light: [13, 25],
    hairWidth: 1,
    ears: 21,
  },
  dome: {
    body: "M10 57v-19a22 22 0 0 1 44 0v19Z",
    crest: "",
    accent: "M32 30L40 23",
    eyeY: 44,
    light: [15, 26],
    hairWidth: 1,
    ears: 21,
    clearEyeY: 40,
  },
  heart: {
    body: "M32 58C16 47 8 38 8 27A12.5 12.5 0 0 1 32 21A12.5 12.5 0 0 1 56 27C56 38 48 47 32 58Z",
    underHat: "M32 58C16 47 8 39 8 29C9 21 20 17 32 17C44 17 55 21 56 29C56 39 48 47 32 58Z",
    crest: "",
    accent: "",
    eyeY: 33,
    light: [14, 21],
    hairWidth: 1.08,
    ears: 22,
  },
  flower: {
    body: "M22.3 20.1A11 11 0 0 1 41.8 20.1A11 11 0 0 1 51.5 37A11 11 0 0 1 41.8 53.9A11 11 0 0 1 22.3 53.9A11 11 0 0 1 12.5 37A11 11 0 0 1 22.3 20.1Z",
    crest: "",
    accent: "",
    eyeY: 36,
    light: [18, 26],
    hairWidth: 1,
    ears: 21,
  },
  star: {
    body: "M32 9L39 24Q40 26 42 26L57 28L46 39Q45 41 45 43L48 57L34 50Q32 49 30 50L16 57L19 43Q19 41 18 39L7 28L22 26Q24 26 25 24Z",
    crest: "",
    accent: "",
    eyeY: 34,
    light: [25, 25],
    hairWidth: 0.8,
    ears: 0,
  },
  cloud: {
    body: "M18 56a12 12 0 0 1 -2 -23a16 16 0 0 1 31 -4a14 14 0 0 1 2 27Z",
    crest: "",
    accent: "",
    eyeY: 39,
    light: [20, 32],
    hairWidth: 0.95,
    ears: 24,
  },
  egg: {
    body: "M32 9C44 9 54 26 54 39A22 20 0 0 1 10 39C10 26 20 9 32 9Z",
    crest: "",
    accent: "M32 9c-1 -4 -4 -6 -8 -6 M32 9c1 -3 3 -5 6 -5",
    eyeY: 38,
    light: [19, 20],
    hairWidth: 0.92,
    ears: 22,
  },
  capsule: {
    body: "M10 34a13 13 0 0 1 13 -13h18a13 13 0 0 1 13 13v9a13 13 0 0 1 -13 13h-18a13 13 0 0 1 -13 -13Z",
    crest: "M29 8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",
    accent: "M32 19V11",
    eyeY: 37,
    light: [14, 25],
    hairWidth: 1.02,
    ears: 22,
  },
  pebble: {
    body: "M14 24C22 10 44 10 52 26C60 42 50 58 32 58C12 58 6 40 14 24Z",
    crest: "",
    accent: "M18 26c3 -5 8 -8 14 -8",
    eyeY: 37,
    light: [18, 20],
    hairWidth: 0.96,
    ears: 23,
  },
  cat: {
    body: "M12 12L25 21H39L52 12V42A20 17 0 0 1 12 42Z",
    underHat: "M12 34C12 22 20 18 32 18C44 18 52 22 52 34V42A20 17 0 0 1 12 42Z",
    crest: "",
    accent: "M17 20v6 M47 20v6",
    eyeY: 38,
    light: [14, 18],
    hairWidth: 1,
    ears: 0,
  },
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
const HAIR_ASLEEP = { fill: "#6C6C76", line: "#4A4A52" };
const INK = "#141416";
const WHITE = "#FFFFFF";

/**
 * Hair, drawn over a forehead that ends at `HAIRLINE` with the eyes at 38. The bottom edge of each
 * silhouette is its fringe, and `top` its highest point.
 */
const HAIR = {
  sweep: {
    top: -35,
    body: "M10 32C2 6 14 -24 45 -35C39 -26 42 -19 47 -11C55 1 59 17 54 32C50 22 37 24 28 22C20 21 14 25 10 32Z",
    strands: "M20 14C18 0 24 -14 33 -22 M32 13C31 2 34 -6 38 -12 M44 14C46 7 44 2 42 -2",
  },
  flame: {
    top: -34,
    body: "M11 32C1 14 12 4 11 -13C19 -9 23 -4 25 2C25 -13 31 -26 41 -34C39 -21 46 -12 47 -1C51 -5 52 -10 52 -15C64 0 64 18 53 32C49 22 43 21 39 26C36 19 28 19 25 26C21 21 15 22 11 32Z",
    strands: "M19 13C16 6 17 0 16 -4 M33 11C32 0 35 -10 37 -18 M48 13C51 8 53 4 53 -1",
  },
  spikes: {
    top: -31,
    body: "M10 32L2 8L16 13L13 -14L26 3L32 -31L39 3L51 -14L48 13L62 8L54 32L46 21L39 27L32 20L25 27L18 21Z",
    strands: "M32 -16V8 M19 0L23 11 M45 0L41 11",
  },
  puff: {
    top: -29,
    body: "M12 28a14 14 0 0 1 -7 -21a14 14 0 0 1 11 -21a17 17 0 0 1 32 0a14 14 0 0 1 11 21a14 14 0 0 1 -7 21a7 7 0 0 1 -13 -6a7 7 0 0 1 -14 0a7 7 0 0 1 -13 6Z",
    strands: "M13 8a6 6 0 0 1 8 -5 M29 -9a6 6 0 0 1 8 2 M44 7a6 6 0 0 1 7 4 M27 12a6 6 0 0 1 8 -3",
  },
  swirl: {
    top: -33,
    body: "M12 32C-2 28 0 12 11 11C4 2 12 -9 21 -9C18 -19 30 -20 33 -33C44 -26 46 -16 42 -9C54 -8 58 2 53 11C66 12 66 28 52 32C42 22 22 22 12 32Z",
    strands: "M12 12C24 17 42 17 52 11 M22 -8C28 -4 38 -4 42 -9",
  },
  mohawk: {
    top: -34,
    body: "M22 27C13 6 17 -20 33 -34C47 -20 51 6 42 27C38 21 26 21 22 27Z",
    strands: "M32 13C29 0 31 -12 33 -20",
  },
  wave: {
    top: -34,
    body: "M10 32C2 10 14 -13 35 -15C51 -17 58 -24 57 -34C74 -20 70 4 54 11C57 18 56 26 54 32C46 21 28 17 10 32Z",
    strands: "M18 13C22 2 32 -4 44 -6 M31 12C38 5 48 2 57 -6",
  },
  bunches: {
    top: -14,
    body: "M10 32C6 20 10 10 20 8C12 6 2 2 -4 -12C10 -14 22 -8 26 2H38C42 -8 54 -14 68 -12C62 2 52 6 44 8C54 10 58 20 54 32C46 20 37 21 32 26C27 21 18 20 10 32Z",
    strands: "M7 -5C14 -2 19 1 22 6 M57 -5C50 -2 45 1 42 6",
  },
} as const;
const HAIRLINE = 28;
/** How tall hair stands on a small face. */
const SHORT_HAIR = 36;

/** What a bot can hold. White cards with an ink line, clear of the eyes and the mouth. */
const ITEMS = {
  mail: { card: "M43 48h20v14h-20Z", detail: "M43 49l10 7l10 -7" },
  search: { card: "M45 53a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z", detail: "M57.2 58.2l5.3 4.8" },
  chart: { card: "M43 46h20v17h-20Z", detail: "M48 59v-4 M53 59v-9 M58 59v-6" },
  code: {
    card: "M42 47h22v16h-22Z",
    detail: "M49.5 51.5l-3.5 3.5l3.5 3.5 M56.5 51.5l3.5 3.5l-3.5 3.5",
  },
  pen: { card: "M43 62l2 -7l12 -12l5 5l-12 12Z", detail: "M54 46l5 5" },
  receipt: { card: "M45 45h16v18l-4 -3l-4 3l-4 -3l-4 3Z", detail: "M49 50h8 M49 54.5h8" },
  clock: { card: "M44 54a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z", detail: "M53 49v5h4" },
  megaphone: { card: "M43 52l15 -7v17l-15 -6Z", detail: "M46.5 58.5l1.5 4.5h3l-1 -3.2 M62 51v5" },
  chat: { card: "M42 46h21v12h-11l-5 5v-5h-5Z", detail: "M47.5 52h.1 M52.5 52h.1 M57.5 52h.1" },
  scales: {
    card: "M41 45h23v18h-23Z",
    detail: "M52.5 48.5v11 M49.5 59.5h6 M46 50h13 M46 50l-1.8 5h3.6Z M59 50l-1.8 5h3.6Z",
  },
  phone: { card: "M47 43h13v20h-13Z", detail: "M52 59h3" },
} as const;

/** Eye styles: where the eyes sit and how far the mouth moves down to clear them. */
const EYES = {
  oval: { xs: [25, 39], mouthDrop: 0 },
  bar: { xs: [26, 38], mouthDrop: 1 },
  wide: { xs: [24, 40], mouthDrop: 3 },
  one: { xs: [32], mouthDrop: 4 },
  visor: { xs: [25.5, 38.5], mouthDrop: 3 },
  glasses: { xs: [24, 40], mouthDrop: 3 },
} as const;

export type BotFaceShape = keyof typeof SHAPES;
export type BotFaceColor = keyof typeof COLORS;

/** The shapes a face can take, in the order a picker shows them. */
export const BOT_FACE_SHAPES = Object.keys(SHAPES) as readonly BotFaceShape[];
/** The colors a face can take, in the order a picker shows them. */
export const BOT_FACE_COLORS = Object.keys(COLORS) as readonly BotFaceColor[];

export type BotFaceEyes = keyof typeof EYES;
export type BotFaceHair = keyof typeof HAIR;
export type BotFaceItem = keyof typeof ITEMS;
/**
 * How the head is painted: one color, a shadow, a colored line around white, or the white
 * edge of a sticker.
 */
export type BotFaceFinish = "flat" | "shaded" | "outline" | "sticker";

/**
 * `character` has a mouth and a crest and raises its hand. `minimal` is a shape with two eyes, which
 * becomes three dots while it thinks and an exclamation mark when it failed.
 */
export type BotFaceStyle = "character" | "minimal";

/** The styles, in the order a picker shows them. */
export const BOT_FACE_STYLES: readonly BotFaceStyle[] = ["character", "minimal"];
/** The eye styles, in the order a picker shows them. */
export const BOT_FACE_EYES = Object.keys(EYES) as readonly BotFaceEyes[];
/** The hair styles, in the order a picker shows them. */
export const BOT_FACE_HAIRS = Object.keys(HAIR) as readonly BotFaceHair[];
/** What a bot can hold, in the order a picker shows it. */
export const BOT_FACE_ITEMS = Object.keys(ITEMS) as readonly BotFaceItem[];
/** The finishes, in the order a picker shows them. */
export const BOT_FACE_FINISHES: readonly BotFaceFinish[] = ["flat", "shaded", "outline", "sticker"];

/** What identifies a bot's face. Plain data, safe to store. */
export interface BotFaceLook {
  shape: BotFaceShape;
  color: BotFaceColor;
  /** Default `character`. A `minimal` face draws no accessory, and `bar` eyes unless it names others. */
  style?: BotFaceStyle;
  /** Draws the antenna, needle or crest of the shape. Default true. */
  accessory?: boolean;
  /** Default `oval`. */
  eyes?: BotFaceEyes;
  /** Bald by default. Hair brings ears and a nose, and takes the place of the accessory. */
  hair?: BotFaceHair;
  /** Default: a color that stands out from the head. */
  hairColor?: BotFaceColor;
  /**
   * What the bot wears, in place of the accessory. A cap, fedora, beret, hard hat or wig hides the
   * hair.
   */
  headwear?: BotFaceHeadwear;
  /** What the bot holds, to tell its job. Not drawn below 36 pixels, the faces that repeat beside messages. */
  item?: BotFaceItem;
  /** Default `flat`. */
  finish?: BotFaceFinish;
}

/**
 * What the bot is doing. `waiting` asks for the person's answer, `error` is a run that failed and
 * `asleep` is a bot that is turned off.
 */
export type BotFaceMood =
  "idle" | "listening" | "thinking" | "writing" | "waiting" | "happy" | "error" | "asleep";

/** The color of the hair on a face that names none: always the same one for a head color. */
export function botFaceHairColor(look: BotFaceLook): BotFaceColor {
  const next = (BOT_FACE_COLORS.indexOf(look.color) + 4) % BOT_FACE_COLORS.length;
  return look.hairColor ?? (BOT_FACE_COLORS[next] as BotFaceColor);
}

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

/**
 * The shapes `botFaceFor` deals from. The list is closed: a longer one would give another face to
 * every bot that has none picked.
 */
const DEALT_SHAPES = [
  "round",
  "square",
  "diamond",
  "drop",
  "pixel",
  "hexagon",
  "dome",
] as const satisfies readonly BotFaceShape[];

/** A face for a bot nobody picked one for: the same handle always gets the same face. */
export function botFaceFor(handle: string): BotFaceLook {
  const hash = hashText(handle);
  return {
    shape: DEALT_SHAPES[hash % DEALT_SHAPES.length] as BotFaceShape,
    color: BOT_FACE_COLORS[(hash >>> 8) % BOT_FACE_COLORS.length] as BotFaceColor,
  };
}

/** The uniform of each department: a glance at the list tells who does what. */
const UNIFORMS = {
  engineering: { headwear: "headphones", item: "code" },
  marketing: { headwear: "cap", item: "megaphone" },
  sales: { headwear: "fedora", item: "phone" },
  design: { headwear: "beret", item: "pen" },
  finance: { headwear: "eyeshade", item: "receipt" },
  support: { headwear: "headset", item: "chat" },
  operations: { headwear: "hardhat", item: "clock" },
  research: { headwear: "goggles", item: "chart" },
  people: { headwear: "flowers", item: "mail" },
  legal: { headwear: "wig", item: "scales" },
} as const satisfies Record<string, { headwear: BotFaceHeadwear; item: BotFaceItem }>;

export type BotDepartment = keyof typeof UNIFORMS;
/** The departments with a uniform, in the order a picker shows them. */
export const BOT_DEPARTMENTS = Object.keys(UNIFORMS) as readonly BotDepartment[];

/** Closed like `DEALT_SHAPES`, and for the same reason. */
const DEALT_HAIR = [
  "sweep",
  "flame",
  "spikes",
  "puff",
  "swirl",
  "mohawk",
  "wave",
  "bunches",
] as const satisfies readonly BotFaceHair[];

/**
 * A face in the uniform of a department. Pass the bot's handle for a new face, always the same one
 * for that handle, or a face to keep it and change only what it wears and holds.
 */
export function botFaceForDepartment(
  department: BotDepartment,
  bot: string | BotFaceLook,
): BotFaceLook {
  const uniform = UNIFORMS[department];
  if (typeof bot !== "string") return { ...bot, ...uniform };
  const look = { ...botFaceFor(bot), ...uniform };
  if (coversHair(uniform.headwear)) return look;
  return { ...look, hair: DEALT_HAIR[(hashText(bot) >>> 4) % DEALT_HAIR.length] as BotFaceHair };
}

export interface FacePath {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  transform?: string;
}

export interface FaceDrawing {
  /** The part of the drawing in view, square. */
  box: { x: number; y: number; side: number };
  /** Head, crest and accent. */
  head: FacePath[];
  hair: FacePath[];
  headwear: FacePath[];
  /** Visor or glasses: behind the eyes, and still while they blink. */
  eyewear: FacePath[];
  /** The part that blinks. */
  eyes: FacePath[];
  mouth: FacePath[];
  item: FacePath[];
  /** How far a raised hand, and what floats beside the head, move to clear ears and hair. */
  clearance: { hand: string; aside: string } | null;
  /** Colors in use, for what a mood draws around the head. */
  fill: string;
  line: string;
}

/** Decimals added in floating point would reach the path as 25.200000000000003. */
const tidy = (value: number) => Math.round(value * 100) / 100;

const disc = (x: number, y: number, rx: number, ry = rx) =>
  `M${tidy(x - rx)} ${tidy(y)}a${rx} ${ry} 0 1 0 ${tidy(2 * rx)} 0a${rx} ${ry} 0 1 0 ${tidy(-2 * rx)} 0Z`;

function openEyes(style: BotFaceEyes, y: number, tall: boolean): FacePath[] {
  const { xs } = EYES[style];
  const each = (draw: (x: number) => string) => xs.map(draw).join(" ");
  switch (style) {
    case "bar":
      return [
        tall
          ? { d: each((x) => `M${x} ${y - 5}v8`), stroke: INK, strokeWidth: 5.4 }
          : { d: each((x) => `M${x} ${y - 3}v6`), stroke: INK, strokeWidth: 4 },
      ];
    case "wide":
      return [
        { d: each((x) => disc(x, y, 6.4)), fill: WHITE },
        { d: each((x) => disc(x + 0.6, y + 0.8, 3.4)), fill: INK },
      ];
    case "one":
      return [
        { d: each((x) => disc(x, y, 8.4)), fill: WHITE },
        { d: each((x) => disc(x + 0.6, y + 0.8, 4.4)), fill: INK },
        { d: each((x) => disc(x + 2.2, y - 1, 1.4)), fill: WHITE },
      ];
    case "visor":
      return [{ d: each((x) => disc(x, y, 2.6)), fill: WHITE }];
    case "glasses":
      return [{ d: each((x) => disc(x, y, 2.6)), fill: INK }];
    default:
      return [
        { d: each((x) => disc(x, y, 3.8, 4.8)), fill: INK },
        { d: each((x) => disc(x + 1.6, y - 2, 1.4)), fill: WHITE },
      ];
  }
}

function eyesFor(mood: BotFaceMood, style: BotFaceEyes, y: number, tall: boolean): FacePath[] {
  const { xs } = EYES[style];
  const lines = (draw: (x: number) => string): FacePath[] => [
    { d: xs.map(draw).join(" "), stroke: style === "visor" ? WHITE : INK, strokeWidth: 3 },
  ];
  switch (mood) {
    case "asleep":
      return lines((x) => `M${x - 3.5} ${y}h7`);
    case "happy":
      return lines((x) => `M${x - 3.5} ${y + 1}q3.5 -5 7 0`);
    case "error":
      return lines((x) => `M${x - 3} ${y - 3}l6 6 M${x + 3} ${y - 3}l-6 6`);
    case "waiting": {
      if (!tall) return openEyes(style, y, tall);
      // With no hand to raise, a minimal face asks with a sideways look, inside the lens if it has one.
      const aside = eyewearFor(style, y).length > 0 ? 2 : 6;
      return lines((x) => `M${x + aside - 1.6} ${y}h3.2`).map((eye) => ({
        ...eye,
        strokeWidth: 4.6,
      }));
    }
    case "thinking":
      return openEyes(style, tall && style === "bar" ? y - 5 : y, tall);
    default:
      return openEyes(style, y, tall);
  }
}

function eyewearFor(style: BotFaceEyes, y: number): FacePath[] {
  if (style === "visor") return [{ d: `M24 ${y}h16`, stroke: INK, strokeWidth: 14 }];
  if (style !== "glasses") return [];
  const lenses = EYES.glasses.xs.map((x) => disc(x, y, 6.4)).join(" ");
  return [
    { d: lenses, fill: WHITE, stroke: INK, strokeWidth: 2.4 },
    { d: `M30.6 ${y}h2.8`, stroke: INK, strokeWidth: 2.4 },
  ];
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

/** The lit part of a shaded face is the head itself, this much smaller and pushed to its corner. */
const LIT = 0.87;

/** `path` in shadow, and the lit part of it over the shadow. */
function shadedPaths(d: string, light: readonly [number, number], fill: string, line: string) {
  const [x, y] = light;
  return [
    { d, fill: line, stroke: line, strokeWidth: 4 },
    {
      d,
      fill,
      stroke: fill,
      strokeWidth: 4,
      transform: `translate(${x} ${y}) scale(${LIT}) translate(${-x} ${-y})`,
    },
  ];
}

function hairTransform(look: BotFaceLook, eyeY: number, short: boolean): string {
  if (!look.hair) return "";
  const rows = short ? tidy(SHORT_HAIR / (HAIRLINE - HAIR[look.hair].top)) : 1;
  return `translate(32 ${HAIRLINE + eyeY - 38}) scale(${SHAPES[look.shape].hairWidth} ${rows}) translate(-32 ${-HAIRLINE})`;
}

function hairFor(look: BotFaceLook, asleep: boolean, transform: string): FacePath[] {
  if (!look.hair) return [];
  const { body, strands } = HAIR[look.hair];
  const { fill, line } = asleep ? HAIR_ASLEEP : COLORS[botFaceHairColor(look)];
  const paths: FacePath[] =
    look.finish === "shaded"
      ? shadedPaths(body, [18, 12], fill, line)
      : [{ d: body, fill: look.finish === "outline" ? WHITE : fill, stroke: fill, strokeWidth: 4 }];
  paths.push({ d: strands, stroke: line, strokeWidth: 2.6 });
  return paths.map((path) => ({
    ...path,
    transform: `${transform} ${path.transform ?? ""}`.trim(),
  }));
}

const STICKER_EDGE = [
  { stroke: "#CFCBC2", strokeWidth: 13 },
  { stroke: WHITE, strokeWidth: 11 },
] as const;

/** A color without its hue, for what a sleeping bot wears. */
function grayOf(hex: string): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
  const level = Math.round(0.3 * r + 0.59 * g + 0.11 * b)
    .toString(16)
    .padStart(2, "0");
  return `#${level}${level}${level}`;
}

function headwearFor(look: BotFaceLook, eyeY: number, asleep: boolean): FacePath[] {
  if (!look.headwear) return [];
  const transform = `translate(32 ${eyeY - 37}) scale(${SHAPES[look.shape].hairWidth} 1) translate(-32 0)`;
  const paint = (color?: string) => (color && asleep ? grayOf(color) : color);
  return headwearPaths(look.headwear).map((path) => ({
    ...path,
    fill: paint(path.fill),
    stroke: paint(path.stroke),
    transform,
  }));
}

function headFor(
  look: BotFaceLook,
  fill: string,
  line: string,
  eyeY: number,
  hairAt: string,
  headwear: FacePath[],
): FacePath[] {
  const shape = SHAPES[look.shape];
  const { crest, accent, light, ears } = shape;
  // Ears, lobes and corners would stick out around a hat, so it sits on a lower crown.
  const body = coversHair(look.headwear) && "underHat" in shape ? shape.underHat : shape.body;
  const finish = look.finish ?? "flat";
  const accessory =
    look.accessory !== false && look.style !== "minimal" && !look.hair && !look.headwear;
  const sides =
    look.hair && ears ? `${disc(32 - ears, eyeY + 1, 5)} ${disc(32 + ears, eyeY + 1, 5)}` : "";
  const paper = finish === "outline" ? WHITE : fill;
  const head: FacePath[] = [];
  if (finish === "sticker") {
    const edge = [body, sides, accessory ? `${crest} ${accent}`.trim() : ""]
      .filter(Boolean)
      .join(" ");
    for (const paint of STICKER_EDGE) {
      if (look.hair) head.push({ d: HAIR[look.hair].body, transform: hairAt, ...paint });
      head.push({ d: edge, ...paint });
      for (const { d, transform, strokeWidth = 0 } of headwear) {
        head.push({ d, transform, ...paint, strokeWidth: strokeWidth + paint.strokeWidth - 4 });
      }
    }
  }
  if (sides) head.push({ d: sides, fill: paper, stroke: fill, strokeWidth: 4 });
  if (finish === "shaded") {
    head.push(...shadedPaths(body, light, fill, line));
  } else {
    head.push({ d: body, fill: paper, stroke: fill, strokeWidth: 4 });
  }
  if (accessory && crest) head.push({ d: crest, fill, stroke: fill, strokeWidth: 2 });
  if (accessory && accent) head.push({ d: accent, stroke: line, strokeWidth: 3 });
  return head;
}

function itemFor(item: BotFaceItem | undefined): FacePath[] {
  if (!item) return [];
  const { card, detail } = ITEMS[item];
  const paths: FacePath[] = [
    // The white edge keeps the ink line visible on a dark page.
    { d: `${card} ${detail}`, stroke: WHITE, strokeWidth: 5 },
    { d: card, fill: WHITE, stroke: INK, strokeWidth: 2.4 },
    { d: detail, stroke: INK, strokeWidth: item === "search" ? 3.4 : 2.2 },
  ];
  return paths.map((path) => ({ ...path, transform: "translate(0 -1.6)" }));
}

/** Cheeks, and a nose where the eyes leave room for one. */
function featuresFor(eyes: BotFaceEyes, y: number, line: string): FacePath[] {
  const cheeks = {
    d: `${disc(20.5, y + 8, 2.4)} ${disc(43.5, y + 8, 2.4)}`,
    fill: line,
    opacity: 0.4,
  };
  const nose = { d: disc(32, y + 4.6, 3, 2.3), fill: line };
  return eyes === "oval" || eyes === "bar" ? [cheeks, nose] : [cheeks];
}

/** Below this many pixels hair is cut short, so the face keeps the room. */
const SMALLEST_WITH_LONG_HAIR = 44;

/** Below this many pixels the thing a bot holds is noise repeated beside every message, so it is left out. */
const SMALLEST_WITH_ITEM = 36;

/** Room for the crest above the 64 by 64 drawing. */
const BOX = { x: -4, y: -8, side: 72 };
/** The white edge of a sticker needs more on every side. */
const STICKER_BOX = { x: -8, y: -11, side: 80 };
const SHORT_HAIR_BOX = { x: -10, y: -20, side: 84 };
const HAIR_BOX = { x: -22.5, y: -44, side: 109 };

function boxFor(look: BotFaceLook, short: boolean): FaceDrawing["box"] {
  const sticker = look.finish === "sticker";
  if (!look.hair) return sticker ? STICKER_BOX : BOX;
  const { x, y, side } = short ? SHORT_HAIR_BOX : HAIR_BOX;
  return sticker ? { x: x - 5, y: y - 5, side: side + 10 } : { x, y, side };
}

/**
 * A saved look, with what this version cannot draw left to its default. One bot whose color was
 * renamed would otherwise take down the page that lists it.
 */
function drawable(look: BotFaceLook): BotFaceLook {
  const known = <T extends string>(all: readonly T[], value: T | undefined) =>
    value !== undefined && all.includes(value) ? value : undefined;
  return {
    ...look,
    shape: known(BOT_FACE_SHAPES, look.shape) ?? "round",
    color: known(BOT_FACE_COLORS, look.color) ?? "blue",
    style: known(BOT_FACE_STYLES, look.style),
    eyes: known(BOT_FACE_EYES, look.eyes),
    hair: known(BOT_FACE_HAIRS, look.hair),
    hairColor: known(BOT_FACE_COLORS, look.hairColor),
    headwear: known(BOT_FACE_HEADWEAR, look.headwear),
    item: known(BOT_FACE_ITEMS, look.item),
    finish: known(BOT_FACE_FINISHES, look.finish),
  };
}

export function drawFace(
  chosen: BotFaceLook,
  mood: BotFaceMood = "idle",
  size = SMALLEST_WITH_LONG_HAIR,
): FaceDrawing {
  const safe = drawable(chosen);
  const look = coversHair(safe.headwear) ? { ...safe, hair: undefined } : safe;
  const shape = SHAPES[look.shape];
  const { fill, line } = mood === "asleep" ? ASLEEP : COLORS[look.color];
  const minimal = look.style === "minimal";
  const eyes = look.eyes ?? (minimal ? "bar" : "oval");
  const eyeY =
    "clearEyeY" in shape && (look.item || look.hair || look.headwear || eyes !== "oval")
      ? shape.clearEyeY
      : shape.eyeY;
  const headwear = headwearFor(look, eyeY, mood === "asleep");
  const short = size < SMALLEST_WITH_LONG_HAIR;
  const hairAt = hairTransform(look, eyeY, short);
  return {
    box: boxFor(look, short),
    head: headFor(look, fill, line, eyeY, hairAt, headwear),
    hair: hairFor(look, mood === "asleep", hairAt),
    headwear,
    eyewear: eyewearFor(eyes, eyeY),
    eyes: eyesFor(mood, eyes, eyeY, minimal),
    mouth: minimal
      ? []
      : look.hair
        ? [
            ...featuresFor(eyes, eyeY, line),
            ...mouthFor(mood, eyeY + Math.max(3, EYES[eyes].mouthDrop)),
          ]
        : mouthFor(mood, eyeY + EYES[eyes].mouthDrop),
    item: size < SMALLEST_WITH_ITEM ? [] : itemFor(look.item),
    clearance: look.hair ? { hand: "translate(7 6)", aside: "translate(21 16)" } : null,
    fill,
    line,
  };
}

export const viewBoxOf = ({ x, y, side }: FaceDrawing["box"]) => `${x} ${y} ${side} ${side}`;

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
  const { box, head, hair, headwear, eyewear, eyes, mouth, item } = drawFace(look, mood, size);
  const paths = [...head, ...hair, ...headwear, ...eyewear, ...eyes, ...mouth, ...item].map(
    ({ d, fill = "none", stroke, strokeWidth, opacity, transform }) =>
      `<path d="${d}" fill="${fill}"${
        stroke
          ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"`
          : ""
      }${opacity ? ` opacity="${opacity}"` : ""}${transform ? ` transform="${transform}"` : ""}/>`,
  );
  const backdrop = background
    ? `<rect x="${box.x}" y="${box.y}" width="${box.side}" height="${box.side}" fill="${escapeAttribute(background)}"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBoxOf(box)}" width="${size}" height="${size}">${backdrop}${paths.join("")}</svg>`;
}
