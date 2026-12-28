import type { Story } from "@ladle/react";
import { NativeSelect } from "./native-select.js";

export default { title: "Primitives / Foundations / NativeSelect" };

const REGIONS = (
  <>
    <option value="us-east-1">US East</option>
    <option value="sa-east-1">South America</option>
    <option value="eu-west-1">Europe</option>
  </>
);

export const Default: Story = () => (
  <div className="grid max-w-xs gap-4">
    <label htmlFor="region" className="text-body-sm text-foreground grid gap-1.5">
      Region
      <NativeSelect id="region" defaultValue="sa-east-1">
        {REGIONS}
      </NativeSelect>
    </label>
    <label htmlFor="region-locked" className="text-body-sm text-foreground grid gap-1.5">
      Region, locked by the plan
      <NativeSelect id="region-locked" disabled>
        {REGIONS}
      </NativeSelect>
    </label>
    <label htmlFor="region-invalid" className="text-body-sm text-foreground grid gap-1.5">
      Region, not available
      <NativeSelect id="region-invalid" aria-invalid="true">
        {REGIONS}
      </NativeSelect>
    </label>
  </div>
);

export const Sizes: Story = () => (
  <div className="flex max-w-lg flex-wrap items-center gap-3">
    {(["sm", "md", "lg"] as const).map((size) => (
      <NativeSelect key={size} size={size} aria-label={`Region, ${size}`} className="w-auto">
        {REGIONS}
      </NativeSelect>
    ))}
  </div>
);

export const Groups: Story = () => (
  <NativeSelect aria-label="Model" className="max-w-xs">
    <optgroup label="Hosted">
      <option>Large</option>
      <option>Small</option>
    </optgroup>
    <optgroup label="On this machine">
      <option>Local</option>
    </optgroup>
  </NativeSelect>
);
