import type { Story } from "@ladle/react";
import { DeleteBotButton } from "./delete-bot-button.js";

export default { title: "Composites / Bot / DeleteBotButton" };

export const Default: Story = () => (
  <DeleteBotButton
    botName="Quill"
    onDelete={() => new Promise((resolve) => setTimeout(resolve, 900))}
  />
);

export const DeleteFails: Story = () => (
  <DeleteBotButton
    botName="The Weekly Competitor and Pricing Watcher of the Lisbon Office"
    onDelete={() => Promise.reject(new Error("The bot is in the middle of a run."))}
  />
);
