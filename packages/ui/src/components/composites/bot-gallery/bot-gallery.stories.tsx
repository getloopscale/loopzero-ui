import type { Story } from "@ladle/react";
import { useState } from "react";
import { type BotDepartment, botFaceForDepartment } from "../../primitives/bot-face/index.js";
import { BotGallery, type GalleryBot } from "./bot-gallery.js";

export default { title: "Composites / Bot / BotGallery" };

const bot = (
  name: string,
  department: BotDepartment,
  role: string,
  author = "LoopScale",
): GalleryBot => ({
  id: name.toLowerCase(),
  name,
  role,
  author,
  category: department.replace(/^./, (letter) => letter.toUpperCase()),
  face: botFaceForDepartment(department, name.toLowerCase()),
});

const BOTS: GalleryBot[] = [
  bot("Patch", "engineering", "Reproduces bug reports and opens a pull request with the fix"),
  bot("Sentry", "engineering", "Watches the build and says what broke it"),
  bot("Quill", "marketing", "Turns findings into posts in your voice"),
  bot("Scout", "marketing", "Watches the market and tells you what launched"),
  bot("Ringer", "sales", "Qualifies new leads and books the call", "Acme"),
  bot("Pixel", "design", "Checks screens against the brand and marks what is off"),
  bot("Tally", "finance", "Files receipts and closes the monthly report"),
  bot("Inbox", "support", "Answers common questions and passes on the hard ones"),
  bot("Tempo", "operations", "Runs the weekly checklist and chases what is late"),
  bot("Gauge", "research", "Reads the numbers and explains what moved"),
  bot("Welcome", "people", "Walks a new hire through the first week", "Acme"),
  bot("Clause", "legal", "Compares a contract with your template"),
];

export const Default: Story = () => {
  const [added, setAdded] = useState<string[]>(["quill"]);
  return (
    <BotGallery
      className="max-w-5xl"
      bots={BOTS.map((one) => ({ ...one, added: added.includes(one.id) }))}
      onAdd={async (id) => {
        await new Promise((resolve) => setTimeout(resolve, 700));
        if (id === "clause") throw new Error("Your plan has no seat left.");
        setAdded((all) => [...all, id]);
      }}
    />
  );
};

export const Loading: Story = () => <BotGallery className="max-w-5xl" bots={[]} loading />;

export const Empty: Story = () => <BotGallery className="max-w-5xl" bots={[]} />;

export const Failed: Story = () => (
  <BotGallery
    className="max-w-5xl"
    bots={[]}
    error="The server took too long to answer."
    onRetry={() => undefined}
  />
);

export const LongText: Story = () => (
  <BotGallery
    className="max-w-5xl"
    bots={[
      {
        id: "watcher",
        name: "The Weekly Competitor and Pricing Watcher of the Lisbon Office",
        role: "Reads reports/2026/12/a-very-long-file-name-that-never-breaks-anywhere-at-all.csv",
        author: "The Operations Team of the Lisbon Office",
        category: "Competitive intelligence and pricing",
      },
      {
        id: "unbroken",
        name: "AVeryLongNameThatNeverBreaksBecauseItHasNoSpaces",
        role: "Checks one thing",
        author: "Acme",
        category: "Averylongcategorythatneverbreaksbecauseithasnospaces",
        added: true,
      },
    ]}
    onAdd={() =>
      Promise.reject(new Error("The plan of this workspace has no seat left for another bot."))
    }
  />
);
