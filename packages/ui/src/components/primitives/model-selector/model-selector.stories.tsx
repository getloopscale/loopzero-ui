import type { Story } from "@ladle/react";
import { useState } from "react";
import { ModelSelector } from "./model-selector.js";

export default { title: "Primitives / Chat / ModelSelector" };

const MODELS = [
  { id: "opus-4-7", label: "Opus 4.7", vendor: "Anthropic", tag: "smart" },
  { id: "sonnet-4-6", label: "Sonnet 4.6", vendor: "Anthropic", tag: "default" },
  { id: "haiku-4-5", label: "Haiku 4.5", vendor: "Anthropic", tag: "fast" },
  { id: "gpt-5-4", label: "GPT-5.4", vendor: "OpenAI" },
  { id: "gemini-2-5", label: "Gemini 2.5", vendor: "Google" },
];

export const Quiet: Story = () => {
  const [value, setValue] = useState("sonnet-4-6");
  return <ModelSelector variant="quiet" value={value} onChange={setValue} options={MODELS} />;
};

export const Default: Story = () => {
  const [value, setValue] = useState("sonnet-4-6");
  return <ModelSelector value={value} onChange={setValue} options={MODELS} />;
};

export const DisabledEmptyAndLong: Story = () => (
  <div className="grid max-w-sm justify-items-start gap-4">
    <ModelSelector value="opus-4-7" options={MODELS} disabled />
    <ModelSelector value="" options={[]} />
    <ModelSelector
      value="long"
      options={[
        {
          id: "long",
          label:
            "claude-experimental-reasoning-preview-2026-12-01-with-a-very-long-identifier-that-does-not-wrap",
        },
      ]}
    />
  </div>
);
