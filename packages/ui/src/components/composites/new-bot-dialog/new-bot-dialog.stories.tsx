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
    face: { shape: "heart", color: "pink", item: "search" },
  },
  {
    id: "quill",
    name: "Quill",
    role: "Turns findings into posts",
    face: { shape: "drop", color: "violet", item: "pen" },
  },
  {
    id: "gauge",
    name: "Gauge",
    role: "Reads the numbers every Monday",
    face: { shape: "flower", color: "amber", eyes: "glasses", item: "chart" },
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

export const WithoutTemplates: Story = () => (
  <NewBotDialog open onOpenChange={() => undefined} onCreate={wait} />
);

export const CreateFails: Story = () => (
  <NewBotDialog
    open
    onOpenChange={() => undefined}
    onCreate={() =>
      Promise.reject(new Error("The plan of this workspace has no seat left for another bot."))
    }
    templates={[
      ...TEMPLATES,
      {
        id: "long",
        name: "The Weekly Competitor and Pricing Watcher of the Lisbon Office",
        role: "Reads reports/2026/12/a-very-long-file-name-that-never-breaks-anywhere-at-all.csv",
        face: { shape: "cloud", color: "sky" },
      },
    ]}
  />
);
