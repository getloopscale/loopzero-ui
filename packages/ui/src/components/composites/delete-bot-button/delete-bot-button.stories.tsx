import type { Story } from "@ladle/react";
import { DeleteBotButton } from "./delete-bot-button.js";

export default { title: "Composites / Bot / DeleteBotButton" };

export const Default: Story = () => (
  <DeleteBotButton
    botName="Quill"
    onDelete={() => new Promise((resolve) => setTimeout(resolve, 900))}
  />
);
