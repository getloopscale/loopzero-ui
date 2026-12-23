import type { Story } from "@ladle/react";
import { useState } from "react";
import { AutopilotSwitch } from "./autopilot-switch.js";

export default { title: "Composites / Bot / AutopilotSwitch" };

export const Default: Story = () => {
  const [on, setOn] = useState(true);
  return (
    <AutopilotSwitch
      className="max-w-md"
      checked={on}
      onCheckedChange={setOn}
      description={
        on
          ? "Articles go out on their own. Social posts still wait for you."
          : "Everything waits for your approval."
      }
    />
  );
};

export const Failed: Story = () => (
  <AutopilotSwitch
    className="max-w-md"
    checked={false}
    onCheckedChange={() => undefined}
    description="Everything waits for your approval."
    error="Only the owner of the project can change this."
  />
);

/** The switch waits for the promise and says why it stays where it was. */
export const Refused: Story = () => (
  <AutopilotSwitch
    className="max-w-md"
    checked={false}
    onCheckedChange={async () => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      throw new Error("Only the owner of the project can change this.");
    }}
    description="Everything waits for your approval."
  />
);

export const Disabled: Story = () => (
  <AutopilotSwitch
    className="max-w-md"
    checked={false}
    disabled
    onCheckedChange={() => undefined}
    description="Only the owner of the project can change this."
  />
);
