import type { Story } from "@ladle/react";
import { useState } from "react";
import { type ApprovalMode, ApprovalModeSelector } from "./approval-mode-selector.js";

export default { title: "Primitives / Agent / ApprovalModeSelector" };

export const Interactive: Story = () => {
  const [mode, setMode] = useState<ApprovalMode>("ask");
  return (
    <div className="max-w-sm">
      <ApprovalModeSelector value={mode} onChange={setMode} />
      <p className="text-muted-foreground mt-3 font-mono text-xs [overflow-wrap:anywhere]">
        value: {mode}
      </p>
    </div>
  );
};

export const Disabled: Story = () => (
  <ApprovalModeSelector value="readonly" onChange={() => undefined} disabled />
);
