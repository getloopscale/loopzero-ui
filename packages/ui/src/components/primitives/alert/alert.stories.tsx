import type { Story } from "@ladle/react";
import { Button } from "../button/button.js";
import { Alert } from "./alert.js";

export default { title: "Primitives / Display / Alert" };

export const Intents: Story = () => (
  <div className="flex w-full max-w-lg flex-col gap-3">
    <Alert intent="info" title="Heads up" description="A new version is available." />
    <Alert intent="success" title="Saved" description="Your changes have been published." />
    <Alert
      intent="warning"
      title="Verify your email"
      description="Click the link we sent to unlock all features."
    />
    <Alert
      intent="destructive"
      title="Deploy failed"
      description="Build exited with code 1. Check the logs."
    />
  </div>
);

export const TitleOnly: Story = () => (
  <div className="w-full max-w-lg">
    <Alert intent="info" title="System will be in maintenance Friday 2-4am UTC" />
  </div>
);

export const WithDescription: Story = () => (
  <div className="w-full max-w-lg">
    <Alert intent="warning" description="You're at 90% of your monthly build minutes." />
  </div>
);

export const WithAction: Story = () => (
  <div className="w-full max-w-lg">
    <Alert
      intent="warning"
      title="Verify your email"
      description="We sent a link to your email. Click it to unlock all features."
      action={
        <Button size="sm" onClick={() => undefined}>
          Resend
        </Button>
      }
    />
  </div>
);

export const Dismissible: Story = () => (
  <div className="w-full max-w-lg">
    <Alert
      intent="info"
      title="New plan available"
      description="The Team plan now includes audit log retention."
      onDismiss={() => undefined}
    />
  </div>
);

export const LongText: Story = () => (
  <div className="w-full max-w-lg">
    <Alert
      intent="destructive"
      title="The build stopped at src/averyveryverylongunbrokenidentifier/with/a/path.tsx"
      description="Fix the import and deploy again. The last version stays online until then."
      action={<Button size="sm">Open the build log</Button>}
      onDismiss={() => undefined}
    />
  </div>
);
