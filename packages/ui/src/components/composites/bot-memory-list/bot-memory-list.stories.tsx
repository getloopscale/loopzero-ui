import type { Story } from "@ladle/react";
import { useState } from "react";
import { type BotMemory, BotMemoryList } from "./bot-memory-list.js";

export default { title: "Composites / Bot / BotMemoryList" };

const MEMORIES: BotMemory[] = [
  {
    id: "voice",
    text: "Posts are short, in the first person, and never use exclamation marks.",
    source: "Conversation about the launch",
    learnedAt: "12 Dec",
  },
  { id: "ask", text: "Ask before publishing on a Friday.", learnedAt: "9 Dec" },
  { id: "name", text: "The product is written LoopZero, with a capital Z." },
];
const later = () => new Promise((resolve) => setTimeout(resolve, 700));

export const Default: Story = () => {
  const [memories, setMemories] = useState(MEMORIES);
  return (
    <BotMemoryList
      className="max-w-2xl"
      memories={memories}
      onEdit={async (id, text) => {
        await later();
        setMemories((all) => all.map((one) => (one.id === id ? { ...one, text } : one)));
      }}
      onForget={async (id) => {
        await later();
        setMemories((all) => all.filter((one) => one.id !== id));
      }}
    />
  );
};

export const Empty: Story = () => <BotMemoryList className="max-w-2xl" memories={[]} />;
