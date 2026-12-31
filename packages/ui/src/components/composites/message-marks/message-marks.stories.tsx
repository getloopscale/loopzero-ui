import type { Story } from "@ladle/react";
import { useState } from "react";
import { BotMessage } from "../bot-message/index.js";
import { MessageMarks } from "./message-marks.client.js";

export default { title: "Composites / Chat / Message marks" };

const Marked = ({ id, text, start }: { id: string; text: string; start?: string }) => {
  const [reaction, setReaction] = useState(start);
  const [pinned, setPinned] = useState(start !== undefined);
  return (
    <BotMessage
      className="group/message"
      name="Scout"
      message={{ id, role: "assistant", parts: [{ type: "text", text }] }}
      actions={
        <MessageMarks reaction={reaction} onReact={setReaction} pinned={pinned} onPin={setPinned} />
      }
    />
  );
};

export const InAConversation: Story = () => (
  <div className="grid max-w-xl gap-4">
    <Marked id="1" text="The drill is back in stock." start="👍" />
    <Marked id="2" text="It costs $89 until Friday." />
  </div>
);
