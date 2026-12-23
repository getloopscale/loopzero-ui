import type { Story } from "@ladle/react";
import { useState } from "react";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { BotFacePicker } from "./bot-face-picker.js";

export default { title: "Primitives / Bot / BotFacePicker" };

export const Default: Story = () => {
  const [look, setLook] = useState<BotFaceLook>({ shape: "drop", color: "violet" });
  return <BotFacePicker value={look} onChange={setLook} className="max-w-md" />;
};
