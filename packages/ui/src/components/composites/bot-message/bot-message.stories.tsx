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

export const Bubbles: Story = () => (
  <div className="grid max-w-2xl gap-6">
    <BotMessage
      variant="bubble"
      name="Scout"
      time="09:12"
      message={message("Three launches this week mention background agents.")}
    />
    <BotMessage
      variant="bubble"
      name="Quill"
      origin={{ kind: "bot", name: "Scout" }}
      time="09:14"
      message={message(
        "The draft is ready. It opens with the three launches of the week and links each announcement, so a reader can check every claim.",
      )}
    />
  </div>
);

/** Before the first words the bot is there and no bubble is drawn. */
export const NothingWrittenYet: Story = () => (
  <BotMessage variant="bubble" name="Quill" mood="thinking" message={message("")} />
);

export const LongText: Story = () => (
  <div className="grid max-w-2xl grid-cols-1 gap-6">
    {(["flat", "bubble"] as const).map((variant) => (
      <BotMessage
        key={variant}
        variant={variant}
        name="The Weekly Competitor and Pricing Watcher of the Lisbon Office"
        origin={{ kind: "routine", name: "Numbers of the week for the whole of the sales team" }}
        time="Yesterday, 09:12"
        message={message(
          "The file is reports/2026/12/a-very-long-file-name-that-never-breaks-anywhere-at-all.csv",
        )}
      />
    ))}
  </div>
);
