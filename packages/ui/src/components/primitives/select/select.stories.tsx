import type { Story } from "@ladle/react";
import { useState } from "react";
import { Select } from "./select.js";

export default { title: "Primitives / Foundations / Select" };

export const Grouped: Story = () => {
  const [v, setV] = useState("");
  return (
    <div className="max-w-xs">
      <Select value={v} onValueChange={setV}>
        <Select.Trigger aria-label="Region">
          <Select.Value placeholder="Pick a region…" />
        </Select.Trigger>
        <Select.Content>
          <Select.Group>
            <Select.Label>Americas</Select.Label>
            <Select.Item value="iad1">Washington, DC (iad1)</Select.Item>
            <Select.Item value="gru1">São Paulo (gru1)</Select.Item>
            <Select.Item value="sfo1">San Francisco (sfo1)</Select.Item>
          </Select.Group>
          <Select.Separator />
          <Select.Group>
            <Select.Label>Europe</Select.Label>
            <Select.Item value="fra1">Frankfurt (fra1)</Select.Item>
            <Select.Item value="lhr1">London (lhr1)</Select.Item>
          </Select.Group>
          <Select.Separator />
          <Select.Group>
            <Select.Label>Asia</Select.Label>
            <Select.Item value="sin1">Singapore (sin1)</Select.Item>
            <Select.Item value="hnd1" disabled>
              Tokyo (hnd1) — coming soon
            </Select.Item>
          </Select.Group>
        </Select.Content>
      </Select>
    </div>
  );
};

export const States: Story = () => (
  <div className="grid max-w-xs gap-4">
    <Select defaultValue="gru1">
      <Select.Trigger aria-label="Region" size="sm">
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="gru1">
          São Paulo, the closest region to most of our customers (gru1)
        </Select.Item>
      </Select.Content>
    </Select>
    <Select>
      <Select.Trigger aria-label="Region with a problem" aria-invalid size="lg">
        <Select.Value placeholder="Pick a region…" />
      </Select.Trigger>
    </Select>
    <Select disabled>
      <Select.Trigger aria-label="Region that cannot change">
        <Select.Value placeholder="Pick a region…" />
      </Select.Trigger>
    </Select>
  </div>
);

export const ManyOptions: Story = () => (
  <div className="max-w-xs">
    <Select>
      <Select.Trigger aria-label="Port">
        <Select.Value placeholder="Pick a port…" />
      </Select.Trigger>
      <Select.Content>
        {Array.from({ length: 60 }, (_, index) => 3000 + index).map((port) => (
          <Select.Item key={port} value={String(port)}>
            {port}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  </div>
);
