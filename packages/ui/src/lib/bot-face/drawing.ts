/**
 * The drawing of a bot's face, shared by the React components and by `botFaceSvg`, so the picture a
 * chat app shows is the face the screen draws. Paths sit on a 64 by 64 box.
 */

/**
 * `eyeY` is the height of the eyes and `light` the corner a shaded face is lit from. `clearEyeY` is
 * the height for large eyes or a held item, on a shape whose eyes sit too low for them.
 */
const SHAPES = {
  round: {
    body: "M10 38a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z",
    crest: "M29 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",
    accent: "M32 16V9",
    eyeY: 37,
    light: [17, 23],
  },
  square: {
    body: "M24 14h16a14 14 0 0 1 14 14v16a14 14 0 0 1 -14 14h-16a14 14 0 0 1 -14 -14v-16a14 14 0 0 1 14 -14Z",
    crest: "",
    accent: "M15 27c11 -6 23 -6 34 0",
    eyeY: 39,
    light: [15, 19],
  },
  diamond: {
    body: "M32 12L53 36L32 59L11 36Z",
    crest: "M32 1L36 9L28 9Z",
    accent: "",
    eyeY: 37,
    light: [22, 24],
  },
  drop: {
    body: "M32 7C42 20 54 29 54 40A22 22 0 0 1 10 40C10 29 22 20 32 7Z",
    crest: "",
    accent: "M32 7c3 -3 8 -4 12 -2",
    eyeY: 40,
    light: [20, 26],
  },
  pixel: {
    body: "M18 14h28v6h6v32h-6v6h-28v-6h-6v-32h6Z",
    crest: "M51 4h5v5h-5Z M57 11h3v3h-3Z",
    accent: "",
    eyeY: 37,
    light: [14, 20],
  },
  hexagon: {
    body: "M32 12L53 24L53 47L32 59L11 47L11 24Z",
    crest: "",
    accent: "M21 16L15 7 M43 16L49 7",
    eyeY: 37,
    light: [13, 25],
  },
  dome: {
    body: "M10 57v-19a22 22 0 0 1 44 0v19Z",
    crest: "",
    accent: "M32 30L40 23",
    eyeY: 44,
    light: [15, 26],
    clearEyeY: 40,
  },
  heart: {
    body: "M32 58C16 47 8 38 8 27A12.5 12.5 0 0 1 32 21A12.5 12.5 0 0 1 56 27C56 38 48 47 32 58Z",
    crest: "",
    accent: "",
    eyeY: 33,
    light: [14, 21],
  },
  flower: {
    body: "M22.3 20.1A11 11 0 0 1 41.8 20.1A11 11 0 0 1 51.5 37A11 11 0 0 1 41.8 53.9A11 11 0 0 1 22.3 53.9A11 11 0 0 1 12.5 37A11 11 0 0 1 22.3 20.1Z",
    crest: "",
    accent: "",
    eyeY: 36,
    light: [18, 26],
  },
  star: {
    body: "M32 9L39 24Q40 26 42 26L57 28L46 39Q45 41 45 43L48 57L34 50Q32 49 30 50L16 57L19 43Q19 41 18 39L7 28L22 26Q24 26 25 24Z",
    crest: "",
    accent: "",
    eyeY: 34,
    light: [25, 25],
  },
  cloud: {
    body: "M18 56a12 12 0 0 1 -2 -23a16 16 0 0 1 31 -4a14 14 0 0 1 2 27Z",
    crest: "",
    accent: "",
    eyeY: 39,
    light: [20, 32],
  },
  egg: {
    body: "M32 9C44 9 54 26 54 39A22 20 0 0 1 10 39C10 26 20 9 32 9Z",
    crest: "",
    accent: "M32 9c-1 -4 -4 -6 -8 -6 M32 9c1 -3 3 -5 6 -5",
    eyeY: 38,
    light: [19, 20],
  },
  capsule: {
    body: "M10 34a13 13 0 0 1 13 -13h18a13 13 0 0 1 13 13v9a13 13 0 0 1 -13 13h-18a13 13 0 0 1 -13 -13Z",
    crest: "M29 8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",
    accent: "M32 19V11",
    eyeY: 37,
    light: [14, 25],
  },
  pebble: {
    body: "M14 24C22 10 44 10 52 26C60 42 50 58 32 58C12 58 6 40 14 24Z",
    crest: "",
    accent: "M18 26c3 -5 8 -8 14 -8",
    eyeY: 37,
    light: [18, 20],
  },
  cat: {
    body: "M12 12L25 21H39L52 12V42A20 17 0 0 1 12 42Z",
    crest: "",
    accent: "M17 20v6 M47 20v6",
    eyeY: 38,
    light: [14, 18],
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
const INK = "#141416";
const WHITE = "#FFFFFF";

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
export type BotFaceItem = keyof typeof ITEMS;
/**
 * How the head is painted: one color, a shadow, a colored line around white, or the white
 * edge of a sticker.
 */
export type BotFaceFinish = "flat" | "shaded" | "outline" | "sticker";

/** The eye styles, in the order a picker shows them. */
export const BOT_FACE_EYES = Object.keys(EYES) as readonly BotFaceEyes[];
/** What a bot can hold, in the order a picker shows it. */
export const BOT_FACE_ITEMS = Object.keys(ITEMS) as readonly BotFaceItem[];
/** The finishes, in the order a picker shows them. */
export const BOT_FACE_FINISHES: readonly BotFaceFinish[] = ["flat", "shaded", "outline", "sticker"];

/** What identifies a bot's face. Plain data, safe to store. */
export interface BotFaceLook {
  shape: BotFaceShape;
  color: BotFaceColor;
  /** Draws the antenna, needle or crest of the shape. Default true. */
  accessory?: boolean;
  /** Default `oval`. */
  eyes?: BotFaceEyes;
  /** What the bot holds, to tell its job. Not drawn below 28 pixels, where it would be a smudge. */
  item?: BotFaceItem;
  /** Default `flat`. */
  finish?: BotFaceFinish;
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

export interface FacePath {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  transform?: string;
}

export interface FaceDrawing {
  /** The part of the drawing in view, square. */
  box: { x: number; y: number; side: number };
  /** Head, crest and accent. */
  head: FacePath[];
  /** Visor or glasses: behind the eyes, and still while they blink. */
  eyewear: FacePath[];
  /** The part that blinks. */
  eyes: FacePath[];
  mouth: FacePath[];
  item: FacePath[];
  /** Colors in use, for what a mood draws around the head. */
  fill: string;
  line: string;
}

/** Decimals added in floating point would reach the path as 25.200000000000003. */
const tidy = (value: number) => Math.round(value * 100) / 100;

const disc = (x: number, y: number, rx: number, ry = rx) =>
  `M${tidy(x - rx)} ${tidy(y)}a${rx} ${ry} 0 1 0 ${tidy(2 * rx)} 0a${rx} ${ry} 0 1 0 ${tidy(-2 * rx)} 0Z`;

function openEyes(style: BotFaceEyes, y: number): FacePath[] {
  const { xs } = EYES[style];
  const each = (draw: (x: number) => string) => xs.map(draw).join(" ");
  switch (style) {
    case "bar":
      return [{ d: each((x) => `M${x} ${y - 3}v6`), stroke: INK, strokeWidth: 4 }];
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

function eyesFor(mood: BotFaceMood, style: BotFaceEyes, y: number): FacePath[] {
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
    default:
      return openEyes(style, y);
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

function headFor(look: BotFaceLook, fill: string, line: string): FacePath[] {
  const { body, crest, accent, light } = SHAPES[look.shape];
  const finish = look.finish ?? "flat";
  const accessory = look.accessory !== false;
  const paper = finish === "outline" ? WHITE : fill;
  const head: FacePath[] = [];
  if (finish === "sticker") {
    const edge = accessory ? `${body} ${crest} ${accent}`.trim() : body;
    head.push({ d: edge, stroke: "#CFCBC2", strokeWidth: 13 });
    head.push({ d: edge, stroke: WHITE, strokeWidth: 11 });
  }
  if (finish === "shaded") {
    const [x, y] = light;
    head.push({ d: body, fill: line, stroke: line, strokeWidth: 4 });
    head.push({
      d: body,
      fill,
      stroke: fill,
      strokeWidth: 4,
      transform: `translate(${x} ${y}) scale(${LIT}) translate(${-x} ${-y})`,
    });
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

/** Below this many pixels the thing a bot holds is a smudge, so it is left out. */
const SMALLEST_WITH_ITEM = 28;

/** Room for the crest above the 64 by 64 drawing. */
const BOX = { x: -4, y: -8, side: 72 };
/** The white edge of a sticker needs more on every side. */
const STICKER_BOX = { x: -8, y: -11, side: 80 };

export function drawFace(
  look: BotFaceLook,
  mood: BotFaceMood = "idle",
  size = SMALLEST_WITH_ITEM,
): FaceDrawing {
  const shape = SHAPES[look.shape];
  const { fill, line } = mood === "asleep" ? ASLEEP : COLORS[look.color];
  const eyes = look.eyes ?? "oval";
  const eyeY =
    "clearEyeY" in shape && (look.item || eyes !== "oval") ? shape.clearEyeY : shape.eyeY;
  return {
    box: look.finish === "sticker" ? STICKER_BOX : BOX,
    head: headFor(look, fill, line),
    eyewear: eyewearFor(eyes, eyeY),
    eyes: eyesFor(mood, eyes, eyeY),
    mouth: mouthFor(mood, eyeY + EYES[eyes].mouthDrop),
    item: size < SMALLEST_WITH_ITEM ? [] : itemFor(look.item),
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
  const { box, head, eyewear, eyes, mouth, item } = drawFace(look, mood, size);
  const paths = [...head, ...eyewear, ...eyes, ...mouth, ...item].map(
    ({ d, fill = "none", stroke, strokeWidth, transform }) =>
      `<path d="${d}" fill="${fill}"${
        stroke
          ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"`
          : ""
      }${transform ? ` transform="${transform}"` : ""}/>`,
  );
  const backdrop = background
    ? `<rect x="${box.x}" y="${box.y}" width="${box.side}" height="${box.side}" fill="${escapeAttribute(background)}"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBoxOf(box)}" width="${size}" height="${size}">${backdrop}${paths.join("")}</svg>`;
}
