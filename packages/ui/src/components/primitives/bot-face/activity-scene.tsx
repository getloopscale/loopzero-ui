import type { ReactNode } from "react";
import type { BotFaceActivity } from "../../../lib/bot-face/activity.js";

const INK = "#141416";
const PAPER = "#FFFFFF";
const FAINT = "#C9CDD8";

interface SceneProps {
  /** The color of the bot, so what it works on belongs to it. */
  fill: string;
}

/** A shape with an ink line, and the white edge that keeps the line visible on a dark page. */
function Card({ d, fill = PAPER }: { d: string; fill?: string }) {
  return (
    <>
      <path d={d} fill={PAPER} stroke={PAPER} strokeWidth={5.4} strokeLinejoin="round" />
      <path d={d} fill={fill} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
    </>
  );
}

/** A line. With `move`, the stylesheet draws it from its start to its end. */
function Line({
  d,
  move,
  color = INK,
  width = 2.2,
}: {
  d: string;
  move?: string;
  color?: string;
  width?: number;
}) {
  return (
    <path
      d={d}
      data-move={move}
      pathLength={move ? 1 : undefined}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** `at` places the part and `move` names its motion: a CSS transform would replace the attribute. */
function Part({ at, move, children }: { at?: string; move: string; children: ReactNode }) {
  return (
    <g transform={at}>
      <g data-move={move}>{children}</g>
    </g>
  );
}

const box = (x: number, y: number, width: number, height: number, r: number) =>
  `M${x + r} ${y}h${width - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${height - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - width}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - height}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

const CHECK = "m-2.6 0.2l1.9 1.9l3.6 -4";

function Search({ fill }: SceneProps) {
  return (
    <Part at="translate(47 45)" move="lens">
      <path d="M7.4 7.4L14 14" stroke={PAPER} strokeWidth={8} strokeLinecap="round" />
      <circle r={10.4} fill="none" stroke={PAPER} strokeWidth={6} />
      <circle r={10.4} fill={PAPER} fillOpacity={0.28} stroke={INK} strokeWidth={3} />
      <path d="M8 8L14 14" stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
      <path d="M8.9 8.9L13.6 13.6" stroke={fill} strokeWidth={1.8} strokeLinecap="round" />
      <Line d="M-6 -2.6a6.6 6.6 0 0 1 3.4 -3.6" color={PAPER} />
    </Part>
  );
}

function Read({ fill }: SceneProps) {
  return (
    <g transform="rotate(4 48 44)">
      <Card d={box(35, 27, 26, 33, 3.5)} />
      <Part move="scan">
        <path d={box(38, 32.4, 20, 5.4, 1.6)} fill={fill} opacity={0.45} />
      </Part>
      <Line d="M40 35H56 M40 41.4H56 M40 47.8H56 M40 54.2H50" />
    </g>
  );
}

function Document({ fill }: SceneProps) {
  return (
    <>
      <g transform="rotate(4 46 44)">
        <Card d={box(33, 27, 26, 33, 3.5)} />
        <Line d="M38 34H46" move="write-1" color={fill} width={3.4} />
        <Line d="M38 41H54" move="write-2" />
        <Line d="M38 47H54" move="write-3" />
        <Line d="M38 53H48" move="write-4" />
      </g>
      <Part at="translate(48 53.6)" move="pencil">
        <Card d="M0 0L1.4 -5.2L11 -14.8L15 -10.8L5.4 -1.2Z" fill={fill} />
        <Line d="M9 -12.8L13 -8.8" />
      </Part>
    </>
  );
}

function Tasks({ fill }: SceneProps) {
  return [0, 1, 2].map((row) => (
    <Part key={row} at={`translate(0 ${27 + row * 11.6})`} move={`row-${row + 1}`}>
      <Card d={box(34, 0, 31, 9, 3)} />
      <circle cx={39.8} cy={4.5} r={2.6} fill={PAPER} stroke={INK} strokeWidth={1.6} />
      <Line d={`M46 4.5H${[60, 56, 58][row]}`} />
      <g transform="translate(39.8 4.5)">
        <g data-move={`tick-${row + 1}`}>
          <circle r={3.6} fill={fill} stroke={INK} strokeWidth={1.4} />
          <path d="M-1.6 0.1l1.2 1.2l2.1 -2.4" fill="none" stroke={INK} strokeWidth={1.4} />
        </g>
      </g>
    </Part>
  ));
}

function Records({ fill }: SceneProps) {
  return (
    <>
      <Card d={box(2, 37, 60, 24, 4)} />
      <Line d="M22 41V57 M42 41V57" color={FAINT} width={1.8} />
      <Line d="M7 42.4H13 M27 42.4H33 M47 42.4H53" width={2} />
      <path d={`${box(26, 53, 12, 4, 1.4)}${box(6, 53, 12, 4, 1.4)}`} fill={FAINT} />
      <Part move="record">
        <path d={box(45.6, 46.2, 13, 6, 1.8)} fill={fill} stroke={INK} strokeWidth={1.6} />
      </Part>
    </>
  );
}

const DAYS = [
  { x: 40, y: 43.4 },
  { x: 53.6, y: 43.4 },
  { x: 46.8, y: 51.6 },
];

function Calendar({ fill }: SceneProps) {
  return (
    <>
      <Card d={box(33, 29, 30, 30, 4)} />
      <path d="M34.1 38V33a2.9 2.9 0 0 1 2.9 -2.9h22a2.9 2.9 0 0 1 2.9 2.9v5Z" fill={fill} />
      <Line d="M33.6 38.4H62.4" />
      <Line d="M41 26.6V31.6 M55 26.6V31.6" width={2.8} />
      <Line
        d="M40 45.4h.1 M46.8 45.4h.1 M53.6 45.4h.1 M40 53.4h.1 M46.8 53.4h.1 M53.6 53.4h.1"
        color={FAINT}
        width={2.6}
      />
      {DAYS.map(({ x, y }, index) => (
        <Part key={x} move={`day-${index + 1}`}>
          <path d={box(x - 2.8, y - 0.6, 5.6, 5, 1.4)} fill={index === 1 ? fill : INK} />
        </Part>
      ))}
    </>
  );
}

function Email({ fill }: SceneProps) {
  return (
    <Part move="send">
      <path
        d="M32 41L47.5 29L63 41V56a3 3 0 0 1 -3 3H35a3 3 0 0 1 -3 -3Z"
        fill={PAPER}
        stroke={PAPER}
        strokeWidth={5.4}
        strokeLinejoin="round"
      />
      <path
        d="M32 41L47.5 29L63 41V46H32Z"
        fill={fill}
        stroke={INK}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Part move="letter">
        <path d={box(36, 30, 23, 22, 2)} fill={PAPER} stroke={INK} strokeWidth={2} />
        <Line d="M40.4 35.4H48" color={fill} width={2.6} />
        <Line d="M40.4 40H54.6" width={2} />
      </Part>
      <path
        d="M32 41L47.5 51L63 41V56a3 3 0 0 1 -3 3H35a3 3 0 0 1 -3 -3Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    </Part>
  );
}

function Message({ fill }: SceneProps) {
  return (
    <>
      <Part move="bubble-1">
        <Card d="M36 26H56a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4H42l-5.4 4V40H36a4 4 0 0 1 -4 -4v-6a4 4 0 0 1 4 -4Z" />
        <Line d="M37.6 33H54" />
      </Part>
      <Part move="bubble-2">
        <Card
          d="M42 45H61a4 4 0 0 1 4 4v5a4 4 0 0 1 -4 4h-.6v4L55 58H42a4 4 0 0 1 -4 -4v-5a4 4 0 0 1 4 -4Z"
          fill={fill}
        />
        {[45.5, 51.5, 57.5].map((x, index) => (
          <circle key={x} data-move={`typing-${index + 1}`} cx={x} cy={51.5} r={1.8} fill={INK} />
        ))}
      </Part>
    </>
  );
}

/** Drawn on the head, so it moves with it. */
export function CallHeadset({ fill, band }: SceneProps & { band: boolean }) {
  return (
    <>
      {band ? (
        <>
          <Line d="M7 32C5 5 59 5 57 32" color={PAPER} width={8} />
          <Line d="M7 32C5 5 59 5 57 32" width={4.6} />
        </>
      ) : null}
      <Card d={`${box(2.4, 30, 9, 16, 4)}${box(52.6, 30, 9, 16, 4)}`} fill={INK} />
      <Line d="M7 35.4V40.6 M57 35.4V40.6" color={fill} width={2.8} />
    </>
  );
}

function Call({ fill }: SceneProps) {
  return (
    <>
      <g data-move="wave-left">
        <Line d="M1.6 36.4a7 7 0 0 0 0 7.6 M-1.8 34a11 11 0 0 0 0 12.4" color={fill} />
      </g>
      <g data-move="wave-right">
        <Line d="M62.4 36.4a7 7 0 0 1 0 7.6 M65.8 34a11 11 0 0 1 0 12.4" color={fill} />
      </g>
    </>
  );
}

function Code({ fill }: SceneProps) {
  return (
    <>
      <path
        d={box(31, 31, 34, 28, 4)}
        fill={INK}
        stroke={PAPER}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Line d="M36 36h.1 M39.8 36h.1 M43.6 36h.1" color="#6A7082" width={2} />
      <Line d="M36 42.6H42" move="type-1" color={fill} width={2.4} />
      <Line d="M46 42.6H58" move="type-2" color={PAPER} width={2.4} />
      <Line d="M40 48H53" move="type-3" color={PAPER} width={2.4} />
      <Line d="M36 53.4H44" move="type-4" color={fill} width={2.4} />
      <path data-move="caret" d="M48.4 51.4v4" stroke={PAPER} strokeWidth={2} />
    </>
  );
}

function Connect({ fill }: SceneProps) {
  return (
    <>
      <Part move="plug">
        <Line d="M-3 57C6 60 10 51.6 18 51.6" color={PAPER} width={6} />
        <Line d="M-3 57C6 60 10 51.6 18 51.6" width={2.6} />
        <Line d="M28 48.6h5.6 M28 54.6h5.6" width={2.8} />
        <Card d={box(16.4, 45, 12.4, 13.2, 4)} fill={fill} />
      </Part>
      <Part move="socket">
        <Line d="M67 57C58 60 54 51.6 46 51.6" color={PAPER} width={6} />
        <Line d="M67 57C58 60 54 51.6 46 51.6" width={2.6} />
        <Card d={box(33, 45, 14.6, 13.2, 4)} />
        <Line d="M42.6 51.6h.1" color={fill} width={4} />
      </Part>
      <g data-move="spark">
        <Line d="M32 41.6V37.6 M26.4 42.4L24 39.2 M37.6 42.4L40 39.2" color={PAPER} width={5} />
        <Line d="M32 41.6V37.6 M26.4 42.4L24 39.2 M37.6 42.4L40 39.2" />
      </g>
    </>
  );
}

function Routine({ fill }: SceneProps) {
  return (
    <Part at="translate(49 46)" move="ring">
      <path d="M-7 8.6L-10 12.4 M7 8.6L10 12.4" stroke={PAPER} strokeWidth={6.6} />
      <Line d="M-7 8.6L-10 12.4 M7 8.6L10 12.4" width={2.8} />
      <Card d="M-12.4 -6.4a5 5 0 0 1 7 -6.6Z M12.4 -6.4a5 5 0 0 0 -7 -6.6Z" fill={fill} />
      <Card d="M-11.4 0a11.4 11.4 0 1 0 22.8 0a11.4 11.4 0 1 0 -22.8 0Z" />
      <Line d="M0 -8v.1 M8 0h.1 M0 8v.1 M-8 0h.1" color={FAINT} width={2} />
      <g data-move="hand">
        {/* The circle centers the box the hand turns in on the middle of the clock. */}
        <circle r={7} fill="none" />
        <Line d="M0 0V-6.4" />
      </g>
      <Line d="M0 0L4 2.4" color={fill} width={2.6} />
      <circle r={1.6} fill={INK} />
    </Part>
  );
}

function Progress({ fill }: SceneProps) {
  return (
    <>
      <g data-move="flag">
        <Line d="M57.4 52V35" color={PAPER} width={6} />
        <Line d="M57.4 52V35" />
        <Card d="M57.4 35h9l-2.6 3.4l2.6 3.4h-9Z" fill={fill} />
      </g>
      <Card d={box(2, 50, 60, 10, 5)} />
      <path
        data-move="fill"
        d="M7 55H57"
        pathLength={1}
        stroke={fill}
        strokeWidth={5.4}
        strokeLinecap="round"
      />
      <Line d="M22 55h.1 M42 55h.1" width={3} />
    </>
  );
}

function Approval({ fill }: SceneProps) {
  return (
    <>
      <Card d={box(31, 32, 34, 25, 4)} />
      <Line d="M36.4 37.8H50" />
      <path d={box(36, 43, 24, 9.4, 3)} fill={PAPER} stroke={INK} strokeWidth={1.8} />
      <g data-move="press">
        <path d={box(36, 43, 24, 9.4, 3)} fill={fill} stroke={INK} strokeWidth={1.8} />
        <Line d={`M48 47.7${CHECK}`} />
      </g>
      <Part at="translate(55 50)" move="cursor">
        <Card d="M0 0L10.4 4.2L6 6L4.2 10.4Z" fill={INK} />
      </Part>
    </>
  );
}

const CONFETTI = [
  "M6 6l-3 -3",
  "M17 -1l-1.4 -4",
  "M32 -3v-4",
  "M46 1l2 -3.6",
  "M57 10l3.6 -2",
  "M61 24h4",
];

function Done({ fill }: SceneProps) {
  return (
    <>
      <g data-move="confetti">
        {CONFETTI.map((d, index) => (
          <Line key={d} d={d} color={index % 2 ? FAINT : fill} width={2.6} />
        ))}
      </g>
      <Part at="translate(50 48)" move="badge">
        <Card d="M-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z" />
        <circle r={7.6} fill={fill} />
        <Line d="M-3.8 0.4l2.7 2.8l5 -5.8" move="check" width={3} />
      </Part>
    </>
  );
}

const SCENES: Record<BotFaceActivity, (props: SceneProps) => ReactNode> = {
  search: Search,
  read: Read,
  document: Document,
  tasks: Tasks,
  records: Records,
  calendar: Calendar,
  email: Email,
  message: Message,
  call: Call,
  code: Code,
  connect: Connect,
  routine: Routine,
  progress: Progress,
  approval: Approval,
  done: Done,
};

/** What the bot works on, drawn in front of it. At rest every scene is a complete picture. */
export function ActivityScene({ activity, fill }: SceneProps & { activity: BotFaceActivity }) {
  const Scene = SCENES[activity];
  return (
    <g data-part="scene">
      <Scene fill={fill} />
    </g>
  );
}
