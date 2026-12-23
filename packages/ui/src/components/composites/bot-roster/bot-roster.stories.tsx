import type { Story } from "@ladle/react";
import { useState } from "react";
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
