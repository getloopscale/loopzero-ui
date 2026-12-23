import type { Story } from "@ladle/react";
import { useState } from "react";
import { BotComputerPanel, type BotComputerState } from "./bot-computer-panel.js";

export default { title: "Composites / Bot / BotComputerPanel" };

const Screen = () => (
  <div className="bg-background text-body-sm text-muted-foreground grid place-items-center">
    The app puts the live screen here
  </div>
);

export const Default: Story = () => {
  const [state, setState] = useState<BotComputerState>("off");
  return (
    <BotComputerPanel
      className="max-w-2xl"
      botName="Scout"
      state={state}
      onWatch={() => setState("watching")}
      onTakeOver={() => setState("person")}
      onGiveBack={() => setState("watching")}
      onStop={() => setState("off")}
    >
      <Screen />
    </BotComputerPanel>
  );
};

export const HeldByAnotherBot: Story = () => (
  <BotComputerPanel className="max-w-2xl" botName="Scout" state="busy" holder="Relay" />
);

export const Failed: Story = () => (
  <BotComputerPanel
    className="max-w-2xl"
    botName="Scout"
    state="off"
    onWatch={() => undefined}
    error="The browser did not open. Try again in a minute."
  />
);

export const Thumbnail: Story = () => (
  <div className="flex flex-wrap gap-6">
    <BotComputerPanel size="thumbnail" botName="Scout" state="watching" onOpen={() => undefined}>
      <Screen />
    </BotComputerPanel>
    <BotComputerPanel size="thumbnail" botName="Quill" state="off" onOpen={() => undefined} />
    <BotComputerPanel size="thumbnail" botName="Gauge" state="busy" holder="Relay" />
  </div>
);
