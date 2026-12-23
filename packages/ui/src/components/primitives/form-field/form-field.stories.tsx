import type { Story } from "@ladle/react";
import { Input } from "../input/input.js";
import { FormField } from "./form-field.js";

export default { title: "Primitives / Foundations / FormField" };

export const Variants: Story = () => (
  <div className="grid max-w-sm gap-4">
    <FormField>
      <FormField.Label>Project name</FormField.Label>
      <FormField.Control>
        <Input placeholder="acme-api" />
      </FormField.Control>
      <FormField.Hint>Lowercase, dashes allowed.</FormField.Hint>
    </FormField>

    <FormField>
      <FormField.Label required>Email</FormField.Label>
      <FormField.Control>
        <Input type="email" placeholder="you@example.com" />
      </FormField.Control>
      <FormField.Hint>We never share your email.</FormField.Hint>
    </FormField>

    <FormField invalid>
      <FormField.Label required>API token</FormField.Label>
      <FormField.Control>
        <Input type="password" placeholder="••••••••" defaultValue="123" />
      </FormField.Control>
      <FormField.Hint>Paste your secret token.</FormField.Hint>
      <FormField.Error>Token must be at least 32 characters.</FormField.Error>
    </FormField>
  </div>
);

export const LongText: Story = () => (
  <div className="max-w-xs">
    <FormField invalid>
      <FormField.Label>
        Path of the configuration file that the agent reads when it starts
      </FormField.Label>
      <FormField.Control>
        <Input defaultValue="/etc/agent.yml" />
      </FormField.Control>
      <FormField.Error>
        Nothing was found at
        /home/dev/projects/company/platform/services/payments/internal/configuration/agent.yml
      </FormField.Error>
    </FormField>
  </div>
);
