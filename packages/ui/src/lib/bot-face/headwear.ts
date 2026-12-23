import type { FacePath } from "./drawing.js";

/**
 * What a bot wears on its head, drawn over a round face with its eyes at 37. `coversHair` marks the
 * pieces that leave no room for hair.
 */
interface HeadwearDrawing {
  coversHair?: boolean;
  paths: readonly FacePath[];
}

const FLOWERS = [
  { x: 12, y: 25, petals: "#FF6FA8", middle: "#FFFFFF" },
  { x: 22, y: 20, petals: "#FFFFFF", middle: "#F2A93B" },
  { x: 32, y: 18, petals: "#F2A93B", middle: "#FFFFFF" },
  { x: 42, y: 20, petals: "#FFFFFF", middle: "#F2A93B" },
  { x: 52, y: 25, petals: "#FF6FA8", middle: "#FFFFFF" },
] as const;

const CUPS = "M4 32h7v13h-7Z M53 32h7v13h-7Z";

const PIECES = {
  headphones: {
    paths: [
      { d: "M7 32C5 6 59 6 57 32", stroke: "#6A7082", strokeWidth: 5 },
      { d: CUPS, fill: "#6A7082", stroke: "#6A7082", strokeWidth: 4 },
      { d: "M7.5 36v5 M56.5 36v5", stroke: "#C9CDD8", strokeWidth: 2.4 },
    ],
  },
  cap: {
    coversHair: true,
    paths: [
      { d: "M11 26a21 20 0 0 1 42 0Z", fill: "#E2487A", stroke: "#E2487A", strokeWidth: 4 },
      { d: "M32 8v13", stroke: "#A92A57", strokeWidth: 2.4 },
      { d: "M34 27C44 23.5 54 24 61 28", stroke: "#A92A57", strokeWidth: 6 },
    ],
  },
  fedora: {
    coversHair: true,
    paths: [
      {
        d: "M14 25C14 10 19 4 26 4C30 4 30 7 32 7C34 7 34 4 38 4C45 4 50 10 50 25Z",
        fill: "#8A6A4F",
        stroke: "#8A6A4F",
        strokeWidth: 4,
      },
      { d: "M14 20C24 23 40 23 50 20", stroke: "#F2D9A8", strokeWidth: 4 },
      { d: "M4 25C18 30 46 30 60 25", stroke: "#6F523A", strokeWidth: 5 },
    ],
  },
  beret: {
    coversHair: true,
    paths: [
      { d: "M32 4C32 1 33 0 35 -1", stroke: "#A8322C", strokeWidth: 3.4 },
      {
        d: "M9 25C-3 12 20 2 42 6C61 10 61 24 53 26C40 21 22 21 9 25Z",
        fill: "#D5473F",
        stroke: "#D5473F",
        strokeWidth: 4,
      },
      { d: "M10 26C23 21.5 40 21.5 53 27", stroke: "#A8322C", strokeWidth: 3 },
    ],
  },
  eyeshade: {
    paths: [
      {
        d: "M8 24C18 18 46 18 56 24L60 31C46 25 18 25 4 31Z",
        fill: "#2F9E5B",
        stroke: "#1F7442",
        strokeWidth: 3,
      },
      { d: "M15 26C26 21.5 38 21.5 49 26", stroke: "#7ED3A0", strokeWidth: 2 },
    ],
  },
  headset: {
    paths: [
      { d: "M7 32C5 8 59 8 57 32", stroke: "#3F6FD8", strokeWidth: 4.4 },
      { d: CUPS, fill: "#3F6FD8", stroke: "#3F6FD8", strokeWidth: 4 },
      { d: "M7 45C8 53 14 55 19 54", stroke: "#3F6FD8", strokeWidth: 2.8 },
      { d: "M20 54h2.5", stroke: "#A9C2F7", strokeWidth: 5 },
    ],
  },
  hardhat: {
    coversHair: true,
    paths: [
      { d: "M11 26a21 21 0 0 1 42 0Z", fill: "#F6B91A", stroke: "#F6B91A", strokeWidth: 4 },
      { d: "M27 8v14 M37 8v14", stroke: "#C98A06", strokeWidth: 3 },
      { d: "M5 27h54", stroke: "#C98A06", strokeWidth: 5 },
    ],
  },
  goggles: {
    paths: [
      { d: "M8 23C20 18 44 18 56 23", stroke: "#6A7082", strokeWidth: 5 },
      {
        d: "M13 20a9 8 0 1 0 18 0a9 8 0 1 0 -18 0Z M33 20a9 8 0 1 0 18 0a9 8 0 1 0 -18 0Z",
        fill: "#BFE9F5",
        stroke: "#4A5063",
        strokeWidth: 2.6,
      },
      { d: "M18 19l4 -3 M38 19l4 -3", stroke: "#FFFFFF", strokeWidth: 2.4 },
    ],
  },
  flowers: {
    paths: FLOWERS.flatMap(({ x, y, petals, middle }) => [
      {
        d: `M${x} ${y - 3}h.1 M${x + 3} ${y - 1}h.1 M${x + 2} ${y + 2.6}h.1 M${x - 2} ${y + 2.6}h.1 M${x - 3} ${y - 1}h.1`,
        stroke: petals,
        strokeWidth: 5.4,
      },
      { d: `M${x} ${y}h.1`, stroke: middle, strokeWidth: 4 },
    ]),
  },
  wig: {
    coversHair: true,
    paths: [
      {
        d: "M10 34a7 7 0 0 1 -3 -12a8 8 0 0 1 6 -12a10 10 0 0 1 14 -7a10 10 0 0 1 14 1a9 9 0 0 1 11 7a8 8 0 0 1 5 12a7 7 0 0 1 -4 11C50 24 42 21 32 22C22 21 14 25 10 34Z",
        fill: "#EDEBE4",
        stroke: "#C2BDB0",
        strokeWidth: 2.6,
      },
      {
        d: "M14 18a4 4 0 0 1 6 -3 M28 9a4 4 0 0 1 7 0 M45 15a4 4 0 0 1 6 3 M24 16a4 4 0 0 1 6 -2 M37 16a4 4 0 0 1 5 2",
        stroke: "#A8A294",
        strokeWidth: 2.2,
      },
    ],
  },
} satisfies Record<string, HeadwearDrawing>;

export type BotFaceHeadwear = keyof typeof PIECES;

const HEADWEAR: Record<BotFaceHeadwear, HeadwearDrawing> = PIECES;

/** What a bot can wear, in the order a picker shows it. */
export const BOT_FACE_HEADWEAR = Object.keys(PIECES) as readonly BotFaceHeadwear[];

/** Whether hair is out of sight under this piece. */
export const coversHair = (headwear?: BotFaceHeadwear) =>
  headwear !== undefined && HEADWEAR[headwear].coversHair === true;

export const headwearPaths = (headwear: BotFaceHeadwear) => HEADWEAR[headwear].paths;
