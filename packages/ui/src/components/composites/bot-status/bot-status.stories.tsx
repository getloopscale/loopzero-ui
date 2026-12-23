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
