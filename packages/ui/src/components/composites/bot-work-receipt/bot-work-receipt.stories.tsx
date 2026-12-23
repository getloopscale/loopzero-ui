import type { Story } from "@ladle/react";
import { useState } from "react";
import { BotWorkReceipt } from "./bot-work-receipt.js";

export default { title: "Composites / Bot / BotWorkReceipt" };

const NEWSLETTERS = ["Morning brief", "Design weekly", "Release notes", "Market digest", "Offers"];

export const Default: Story = () => {
  const [undone, setUndone] = useState(false);
  return (
    <div className="grid max-w-xl gap-4">
      <BotWorkReceipt
        botName="Inbox"
        face={{ shape: "round", color: "sky", headwear: "headset", item: "chat" }}
        summary="Archived 5 newsletters"
        time="09:14"
        items={NEWSLETTERS.map((label) => ({ id: label, label, detail: "Archived" }))}
        undone={undone}
        onUndo={async () => {
          await new Promise((resolve) => setTimeout(resolve, 700));
          setUndone(true);
        }}
      />
      <BotWorkReceipt
        botName="Tally"
        face={{ shape: "egg", color: "amber", headwear: "eyeshade", item: "receipt" }}
        summary="Filed 2 receipts"
        time="Yesterday"
        items={[
          { id: "a", label: "Train to Porto", detail: "€ 31.20", href: "https://example.com/a" },
          { id: "b", label: "Team lunch", detail: "€ 84.00", href: "https://example.com/b" },
        ]}
      />
      <BotWorkReceipt botName="Tempo" summary="Checked the weekly list. Nothing is late." />
    </div>
  );
};

export const UndoFails: Story = () => (
  <BotWorkReceipt
    className="max-w-xl"
    botName="Quill"
    summary="Published 1 post"
    time="now"
    onUndo={() => Promise.reject(new Error("The post already has replies."))}
  />
);

export const LongText: Story = () => (
  <BotWorkReceipt
    className="max-w-xl"
    botName="The Weekly Competitor and Pricing Watcher of the Lisbon Office"
    summary="Moved 2 files to reports/2026/12/a-very-long-folder-name-that-never-breaks-anywhere"
    time="Yesterday, 18:40"
    items={[
      {
        id: "a",
        label: "reports/2026/12/a-very-long-file-name-that-never-breaks-anywhere-at-all.csv",
        href: "https://example.com/a",
        detail: "Moved",
      },
      {
        id: "b",
        label: "Notes",
        detail: "Moved to archive/2026/12/another-long-folder-name-that-never-breaks-anywhere",
      },
    ]}
    onUndo={() => undefined}
  />
);

export const Undone: Story = () => (
  <BotWorkReceipt className="max-w-xl" botName="Quill" summary="Published 1 post" undone />
);
