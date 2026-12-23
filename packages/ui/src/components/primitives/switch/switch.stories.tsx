import type { Story } from "@ladle/react";
import { useState } from "react";
import { Label } from "../label/label.js";
import { Switch } from "./switch.js";

export default { title: "Primitives / Foundations / Switch" };

export const Settings: Story = () => {
  const [autoAccept, setAutoAccept] = useState(true);
  const [notify, setNotify] = useState(false);
  return (
    <div className="bg-card grid max-w-sm gap-4 rounded-xl border p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
          <Label htmlFor="autoaccept">Auto-accept edits</Label>
          <span className="text-body-sm text-muted-foreground">
            Approve every agent file change without prompting.
          </span>
        </div>
        <Switch id="autoaccept" checked={autoAccept} onCheckedChange={setAutoAccept} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
          <Label htmlFor="notify">Deploy notifications</Label>
          <span className="text-body-sm text-muted-foreground">
            Email me when a deploy succeeds or fails.
          </span>
        </div>
        <Switch id="notify" checked={notify} onCheckedChange={setNotify} />
      </div>
      <div className="flex items-center justify-between gap-3 opacity-60">
        <Label htmlFor="beta">Beta features (disabled)</Label>
        <Switch id="beta" disabled />
      </div>
    </div>
  );
};

export const Sizes: Story = () => (
  <div className="grid justify-items-start gap-4">
    {(["sm", "md", "lg"] as const).map((size) => (
      <div key={size} className="flex items-center gap-4">
        <Switch size={size} aria-label={`Off, size ${size}`} />
        <Switch size={size} aria-label={`On, size ${size}`} defaultChecked />
      </div>
    ))}
  </div>
);
