import type { Story } from "@ladle/react";
import { useState } from "react";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { BotFacePicker } from "./bot-face-picker.js";

export default { title: "Primitives / Bot / BotFacePicker" };

export const Default: Story = () => {
  const [look, setLook] = useState<BotFaceLook>({ shape: "drop", color: "violet" });
  return <BotFacePicker value={look} onChange={setLook} className="max-w-md" />;
};

/** Hair brings a color of its own, so one more group opens under it. */
export const WithHair: Story = () => {
  const [look, setLook] = useState<BotFaceLook>({ shape: "round", color: "amber", hair: "sweep" });
  return <BotFacePicker value={look} onChange={setLook} className="max-w-md" />;
};

export const Disabled: Story = () => (
  <BotFacePicker
    value={{ shape: "drop", color: "violet" }}
    onChange={() => undefined}
    disabled
    className="max-w-md"
  />
);
