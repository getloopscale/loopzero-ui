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
