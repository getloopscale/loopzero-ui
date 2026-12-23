import type { Story } from "@ladle/react";
import { useState } from "react";
import { Label } from "../label/label.js";
import { RadioGroup } from "./radio-group.js";

export default { title: "Primitives / Foundations / RadioGroup" };

export const Plans: Story = () => {
  const [v, setV] = useState("pro");
  return (
    <RadioGroup value={v} onValueChange={setV} aria-label="Plan" className="max-w-sm">
      {[
        { id: "starter", label: "Starter", hint: "Free · 1 project · 3 members" },
        { id: "pro", label: "Pro", hint: "$29/mo · 3 projects · 10 members" },
        { id: "team", label: "Team", hint: "$79/mo · 10 projects · 25 members" },
      ].map((opt) => (
        <div key={opt.id} className="border-border/40 flex items-start gap-3 rounded-lg border p-3">
          <RadioGroup.Item value={opt.id} id={opt.id} className="mt-0.5" />
          <div className="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
            <Label htmlFor={opt.id}>{opt.label}</Label>
            <span className="text-body-sm text-muted-foreground">{opt.hint}</span>
          </div>
        </div>
      ))}
    </RadioGroup>
  );
};

export const DisabledAndInvalid: Story = () => (
  <div className="grid gap-6">
    <RadioGroup defaultValue="a" aria-label="Plan that cannot change" disabled>
      <RadioGroup.Item value="a" aria-label="Starter" />
      <RadioGroup.Item value="b" aria-label="Pro" />
    </RadioGroup>
    <RadioGroup aria-label="Plan that is missing">
      <RadioGroup.Item value="a" aria-label="Starter" aria-invalid />
      <RadioGroup.Item value="b" aria-label="Pro" aria-invalid />
    </RadioGroup>
  </div>
);
