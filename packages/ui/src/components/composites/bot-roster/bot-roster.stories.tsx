import type { Story } from "@ladle/react";
import { useState } from "react";
import { BOT_DEPARTMENTS, botFaceForDepartment } from "../../primitives/bot-face/index.js";
import { Button } from "../../primitives/button/index.js";
import { BotRoster } from "./bot-roster.js";
import type { BotSummary } from "./index.js";

export default { title: "Composites / Bot / BotRoster" };

const BOTS: BotSummary[] = [
  {
    handle: "scout",
    name: "Scout",
    face: { shape: "heart", color: "pink", item: "search" },
    mood: "thinking",
    lastMessage: "Three launches this week mention background agents",
    lastMessageAt: "09:12",
    unread: 2,
  },
  {
    handle: "quill",
    name: "Quill",
    face: { shape: "drop", color: "violet", item: "pen" },
    mood: "waiting",
    lastMessage: "The draft is ready for you",
    lastMessageAt: "08:40",
  },
  { handle: "gauge", name: "Gauge", role: "Reads the numbers every Monday", enabled: false },
];

export const Default: Story = () => {
  const [active, setActive] = useState("quill");
  return <BotRoster bots={BOTS} activeHandle={active} onSelect={setActive} className="max-w-xs" />;
};

const TEAM: BotSummary[] = (
  [
    ["Quill", "Can I publish it?", "waiting", "teal", "flame", "blue", "pen"],
    ["Scout", "Reading 12 sources", "thinking", "amber", "sweep", "pink", "search"],
    ["Inbox", "41 threads read, 6 drafts held", "idle", "sky", "wave", "yellow", "mail"],
    ["Tally", "Report filed, 9 receipts", "idle", "pink", "puff", "violet", "receipt"],
    ["Patch", "Reproduced 4 of 6", "idle", "violet", "spikes", "green", "code"],
    ["Gauge", "Signups are up this week", "idle", "orange", "swirl", "sky", "chart"],
    ["Ringer", "Two calls booked", "idle", "yellow", "bunches", "teal", "phone"],
    ["Tempo", "Next run on Monday", "idle", "green", "mohawk", "plum", "clock"],
  ] as const
).map(([name, lastMessage, mood, color, hair, hairColor, item]) => ({
  handle: name.toLowerCase(),
  name,
  lastMessage,
  mood,
  face: { shape: "round", color, hair, hairColor, item },
}));

/** A full team: two bots have something going on, and only they move. */
export const FullTeam: Story = () => (
  <BotRoster bots={TEAM} activeHandle="quill" className="max-w-xs" />
);

/** One bot of each department, told apart by what it wears. */
export const Departments: Story = () => (
  <BotRoster
    bots={BOT_DEPARTMENTS.map((department) => ({
      handle: department,
      name: department.replace(/^./, (letter) => letter.toUpperCase()),
      role: "Ready to work",
      face: botFaceForDepartment(department, department),
    }))}
    className="max-w-xs"
  />
);

export const Loading: Story = () => <BotRoster bots={[]} loading className="max-w-xs" />;

export const Empty: Story = () => (
  <BotRoster bots={[]} emptyAction={<Button size="sm">New bot</Button>} className="max-w-xs" />
);

export const Failed: Story = () => (
  <BotRoster
    bots={[]}
    error="The server took too long to answer."
    onRetry={() => undefined}
    className="max-w-xs"
  />
);

/** A page of its own. */
export const Grid: Story = () => (
  <BotRoster
    layout="grid"
    bots={TEAM.map((bot, at) => ({ ...bot, unread: at === 0 ? 1 : 0, enabled: at !== 6 }))}
    activeHandle="scout"
    className="max-w-3xl"
  />
);

/** A narrow rail: the name shows on hover and is read aloud. */
export const Compact: Story = () => (
  <div className="flex flex-wrap gap-10">
    <BotRoster
      layout="compact"
      bots={TEAM.map((bot, at) => ({ ...bot, unread: at === 0 ? 1 : 0 }))}
      activeHandle="quill"
      className="w-12"
    />
    <BotRoster layout="compact" bots={TEAM} activeHandle="scout" />
  </div>
);

export const LoadingGrid: Story = () => (
  <BotRoster layout="grid" bots={[]} loading className="max-w-3xl" />
);

const LONG: BotSummary[] = [
  {
    handle: "watcher",
    name: "The Weekly Competitor and Pricing Watcher of the Lisbon Office",
    mood: "waiting",
    lastMessage: "reports/2026/12/a-very-long-file-name-that-never-breaks-anywhere-at-all.csv",
    lastMessageAt: "Yesterday",
    unread: 128,
  },
  {
    handle: "a-very-long-handle-that-never-breaks",
    name: "AVeryLongNameThatNeverBreaksBecauseItHasNoSpaces",
    role: "Reads every report of every office and says in one line what moved since the last one",
    enabled: false,
  },
];

export const LongText: Story = () => (
  <div className="grid max-w-md grid-cols-1 gap-8">
    <BotRoster bots={LONG} activeHandle="watcher" className="max-w-xs" />
    <BotRoster layout="grid" bots={LONG} />
    <BotRoster layout="compact" bots={LONG} />
  </div>
);
