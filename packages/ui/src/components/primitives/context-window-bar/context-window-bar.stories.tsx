import type { Story } from "@ladle/react";
import { ContextWindowBar } from "./context-window-bar.js";

export default { title: "Primitives / Agent / ContextWindowBar" };

export const Levels: Story = () => (
  <div className="grid max-w-md gap-6">
    <ContextWindowBar
      used={32_400}
      total={200_000}
      label="Context, Sonnet 4.6"
      trailing="~168k tokens left"
    />
    <ContextWindowBar used={156_000} total={200_000} label="Context near the warning" />
    <ContextWindowBar used={186_000} total={200_000} label="Context almost full" />
    <ContextWindowBar used={56_000} total={1_000_000} label="Context, Opus 4.7 (1M)" />
    <ContextWindowBar used={12_000} total={200_000} compact />
  </div>
);

export const UnknownSize: Story = () => (
  <div className="max-w-md">
    <ContextWindowBar used={12_400} total={0} estimated />
  </div>
);
