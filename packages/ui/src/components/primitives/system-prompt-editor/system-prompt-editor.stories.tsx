import type { Story } from "@ladle/react";
import { useState } from "react";
import { SystemPromptEditor } from "./system-prompt-editor.js";

export default { title: "Primitives / Agent / SystemPromptEditor" };

const DEFAULT = `You are LoopZero, an autonomous coding agent. You operate in a controlled sandbox.

Principles:
- Prefer the simplest solution that solves the problem.
- Stop and ask when below 95% confidence.
- Never run destructive commands without explicit confirmation.
- Honor the active permission matrix at all times.`;

export const Default: Story = () => {
  const [override, setOverride] = useState("");
  return (
    <SystemPromptEditor
      className="max-w-2xl"
      defaultPrompt={DEFAULT}
      override={override}
      onOverrideChange={setOverride}
      tokenEstimate={Math.round((override || DEFAULT).length / 4)}
    />
  );
};

export const Overridden: Story = () => {
  const [override, setOverride] = useState("Answer in one paragraph.");
  return (
    <SystemPromptEditor
      className="max-w-2xl"
      defaultPrompt={DEFAULT}
      override={override}
      onOverrideChange={setOverride}
    />
  );
};
