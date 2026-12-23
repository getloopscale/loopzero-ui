import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button } from "../../primitives/button/index.js";
import { type BotTemplate, NewBotDialog } from "./new-bot-dialog.js";

export default { title: "Composites / Bot / NewBotDialog" };

const TEMPLATES: BotTemplate[] = [
  {
    id: "scout",
    name: "Scout",
    role: "Watches the market for news",
    face: { shape: "round", color: "blue" },
  },
  {
    id: "quill",
    name: "Quill",
    role: "Turns findings into posts",
    face: { shape: "drop", color: "violet" },
  },
  {
    id: "gauge",
    name: "Gauge",
    role: "Reads the numbers every Monday",
    face: { shape: "dome", color: "green" },
  },
];

const wait = () => new Promise((resolve) => setTimeout(resolve, 1200));

export const Default: Story = () => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>New bot</Button>
      <NewBotDialog open={open} onOpenChange={setOpen} onCreate={wait} templates={TEMPLATES} />
    </>
  );
};
