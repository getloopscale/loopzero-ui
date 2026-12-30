import type { Story } from "@ladle/react";
import { BotStatus } from "./bot-status.js";

export default { title: "Composites / Bot / BotStatus" };

export const Moods: Story = () => (
  <div className="grid gap-4">
    <BotStatus name="Scout" mood="thinking" detail="Reading 12 sources" />
    <BotStatus name="Quill" mood="writing" />
    <BotStatus name="Relay" mood="waiting" detail="Approve the post to go on" />
    <BotStatus name="Gauge" mood="error" detail="The analytics account signed out" />
    <BotStatus name="Atlas" mood="asleep" />
  </div>
);

export const Activities: Story = () => (
  <div className="grid gap-4">
    <BotStatus name="Scout" activity="search" detail="12 sources so far" />
    <BotStatus name="Quill" activity="document" />
    <BotStatus name="Relay" activity="approval" detail="Approve the post to go on" />
    <BotStatus variant="card" name="Atlas" activity="email" detail="To the launch list" />
    <BotStatus variant="badge" name="Gauge" activity="calendar" />
  </div>
);

export const Variants: Story = () => (
  <div className="grid max-w-md justify-items-start gap-6">
    <BotStatus variant="badge" name="Scout" mood="thinking" detail="Reading 12 sources" />
    <BotStatus variant="badge" name="Quill" mood="waiting" />
    <BotStatus
      variant="card"
      className="w-full"
      name="Scout"
      mood="thinking"
      detail="Reading 12 sources"
      face={{ shape: "round", color: "amber", hair: "sweep", hairColor: "pink", item: "search" }}
    />
    <BotStatus
      variant="card"
      className="w-full"
      name="Gauge"
      mood="error"
      detail="No access to the sheet"
    />
  </div>
);

const LONG_NAME = "The Weekly Competitor and Pricing Watcher of the Lisbon Office";
const PATH = "reports/2026/12/a-very-long-file-name-that-never-breaks-anywhere-at-all.csv";

export const LongText: Story = () => (
  <div className="grid max-w-md grid-cols-1 justify-items-start gap-6">
    <BotStatus name={LONG_NAME} mood="thinking" detail={`Reading ${PATH}`} />
    <BotStatus variant="badge" name={LONG_NAME} mood="thinking" detail={`Reading ${PATH}`} />
    <BotStatus variant="card" name={LONG_NAME} mood="error" detail={`Could not open ${PATH}`} />
  </div>
);
