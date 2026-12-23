import type { Story } from "@ladle/react";
import { BotProfileForm } from "./bot-profile-form.js";

export default { title: "Composites / Bot / BotProfileForm" };

const PROFILE = {
  name: "Quill",
  role: "Turns findings into posts",
  voice: "Short and direct, first person",
  instructions: "Open with the finding. Link the source. Never invent a number.",
  face: { shape: "drop", color: "violet" },
  enabled: true,
} as const;

const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

export const Default: Story = () => (
  <BotProfileForm className="max-w-xl" defaultValue={PROFILE} onSave={wait} />
);

export const SaveFails: Story = () => (
  <BotProfileForm
    className="max-w-xl"
    defaultValue={PROFILE}
    onSave={async () => {
      await wait();
      throw new Error("Another bot already uses this name.");
    }}
  />
);

export const TurnedOff: Story = () => (
  <BotProfileForm
    className="max-w-xl"
    defaultValue={{ ...PROFILE, enabled: false }}
    onSave={wait}
  />
);
