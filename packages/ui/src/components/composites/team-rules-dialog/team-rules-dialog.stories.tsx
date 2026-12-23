import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button } from "../../primitives/button/index.js";
import { AutopilotSwitch } from "../autopilot-switch/index.js";
import { TeamRulesDialog } from "./team-rules-dialog.js";

export default { title: "Composites / Bot / TeamRulesDialog" };

const ORIGINAL = "Cite the source of every number.\nAsk before you publish.";

export const Default: Story = () => {
  const [open, setOpen] = useState(true);
  const [autopilot, setAutopilot] = useState(false);
  const [rules, setRules] = useState(`${ORIGINAL}\nWrite in British English.`);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Team rules</Button>
      <TeamRulesDialog
        open={open}
        onOpenChange={setOpen}
        rules={rules}
        originalRules={ORIGINAL}
        onSave={setRules}
      >
        <AutopilotSwitch
          checked={autopilot}
          onCheckedChange={setAutopilot}
          description="Articles go out on their own. Social posts still wait for you."
        />
      </TeamRulesDialog>
    </>
  );
};

export const SaveFails: Story = () => (
  <TeamRulesDialog
    open
    onOpenChange={() => undefined}
    rules={ORIGINAL}
    onSave={() => Promise.reject(new Error("Only the owner of the team can change this."))}
  />
);
