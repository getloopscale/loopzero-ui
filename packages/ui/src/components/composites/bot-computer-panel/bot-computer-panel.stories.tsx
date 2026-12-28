import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button } from "../../primitives/button/index.js";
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

const STATES: BotComputerState[] = ["starting", "watching", "person", "unavailable"];

export const States: Story = () => (
  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
    {STATES.map((state) => (
      <BotComputerPanel
        key={state}
        botName="Scout"
        state={state}
        onTakeOver={() => undefined}
        onGiveBack={() => undefined}
        onStop={() => undefined}
      >
        <Screen />
      </BotComputerPanel>
    ))}
  </div>
);

/** The screen takes the height that is left, and the product adds a button of its own. */
export const Fill: Story = () => (
  <div className="flex h-96 max-w-2xl">
    <BotComputerPanel
      className="flex-1"
      size="fill"
      botName="Scout"
      state="watching"
      onTakeOver={() => undefined}
      onStop={() => undefined}
      actions={
        <Button size="sm" variant="ghost">
          Show beside the chat
        </Button>
      }
    >
      <Screen />
    </BotComputerPanel>
  </div>
);

/** The button waits for the promise and the panel says why it was refused. */
export const WatchFails: Story = () => (
  <BotComputerPanel
    className="max-w-2xl"
    botName="The Weekly Competitor and Pricing Watcher of the Lisbon Office"
    state="off"
    onWatch={async () => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      throw new Error("Every computer is in use. Try again in a minute.");
    }}
  />
);
