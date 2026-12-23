import type { Story } from "@ladle/react";
import { BotMessage } from "./bot-message.js";

export default { title: "Composites / Bot / BotMessage" };

const message = (text: string) => ({
  id: text,
  role: "assistant" as const,
  parts: [{ type: "text" as const, text }],
});

export const Origins: Story = () => (
  <div className="grid max-w-2xl gap-8">
    <BotMessage
      name="Scout"
      face={{ shape: "round", color: "blue" }}
      time="09:12"
      message={message("Three launches this week mention background agents.")}
    />
    <BotMessage
      name="Gauge"
      face={{ shape: "dome", color: "green" }}
      origin={{ kind: "routine", name: "Monday numbers" }}
      time="09:00"
      message={message("Signups grew from 40 to 52 since last Monday.")}
    />
    <BotMessage
      name="Quill"
      face={{ shape: "drop", color: "violet" }}
      origin={{ kind: "bot", name: "Scout" }}
      mood="writing"
      message={message("Writing the first paragraph")}
    />
  </div>
);
