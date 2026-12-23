import type { Story } from "@ladle/react";
import { MessageSquare, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "../../primitives/button/index.js";
import { FolderSelector } from "../../primitives/folder-selector/index.js";
import { ModelSelector } from "../../primitives/model-selector/index.js";
import { QuickActionChips } from "../../primitives/quick-action-chips/index.js";
import { ChatComposer } from "./chat-composer.js";

export default { title: "Composites / Chat / ChatComposer" };

const MODELS = [
  { id: "opus-4-7", label: "Opus 4.7", tag: "smart" },
  { id: "sonnet-4-6", label: "Sonnet 4.6", tag: "default" },
];

export const Chat: Story = () => {
  const [v, setV] = useState("");
  const [m, setM] = useState("sonnet-4-6");
  return (
    <ChatComposer
      className="max-w-2xl"
      value={v}
      onValueChange={setV}
      onSubmit={(x) => console.log("submit", x)}
      trailingActions={<ModelSelector variant="quiet" value={m} onChange={setM} options={MODELS} />}
    />
  );
};

export const Infra: Story = () => {
  const [v, setV] = useState("");
  const [m, setM] = useState("sonnet-4-6");
  return (
    <ChatComposer
      mode="infra"
      className="max-w-2xl"
      value={v}
      onValueChange={setV}
      contextSlot={<FolderSelector path="~/Downloads/capturas" className="w-full" />}
      trailingActions={<ModelSelector variant="quiet" value={m} onChange={setM} options={MODELS} />}
    />
  );
};

export const Code: Story = () => {
  const [v, setV] = useState("/");
  return (
    <ChatComposer
      mode="code"
      className="max-w-2xl"
      value={v}
      onValueChange={setV}
      placeholder="Type / for commands"
    />
  );
};

export const Running: Story = () => {
  const [v, setV] = useState("Deploy to production");
  return (
    <ChatComposer
      className="max-w-2xl"
      value={v}
      onValueChange={setV}
      running
      onStop={() => undefined}
    />
  );
};

export const Compact: Story = () => {
  const [v, setV] = useState("");
  const [running, setRunning] = useState(false);
  return (
    <div className="mx-auto flex w-full max-w-[770px] flex-col gap-6">
      <h1 className="text-center text-[26px] font-normal tracking-tight">Ready when you are.</h1>
      <ChatComposer
        variant="compact"
        value={v}
        onValueChange={setV}
        placeholder="Ask anything"
        running={running}
        onSubmit={() => setRunning(true)}
        onStop={() => setRunning(false)}
        leadingActions={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="More actions"
            className="size-7"
          >
            <Plus className="size-4" />
          </Button>
        }
        trailingActions={
          <span className="text-muted-foreground font-mono text-xs">sonnet-4-6</span>
        }
      />
      <QuickActionChips
        variant="list"
        onSelect={(id) => setV(id)}
        actions={[
          { id: "Plan my week", label: "Plan my week", icon: MessageSquare },
          { id: "Summarize a text", label: "Summarize a text", icon: MessageSquare },
          { id: "Write a message", label: "Write a message", icon: MessageSquare },
        ]}
      />
    </div>
  );
};

export const SendFailed: Story = () => {
  const [v, setV] = useState("Compare last week's deploys with this week's and tell me what broke");
  return (
    <ChatComposer
      className="max-w-2xl"
      value={v}
      onValueChange={setV}
      error="The message was not sent: you are offline. Your text is still here."
    />
  );
};

export const Disabled: Story = () => (
  <ChatComposer
    className="max-w-2xl"
    value=""
    onValueChange={() => undefined}
    onAttach={() => undefined}
    placeholder="Choose a project to start"
    disabled
  />
);
