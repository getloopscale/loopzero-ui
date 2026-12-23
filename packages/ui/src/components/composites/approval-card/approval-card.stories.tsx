import type { Story } from "@ladle/react";
import { ApprovalCard } from "./approval-card.js";

export default { title: "Composites / Agent / ApprovalCard" };

export const Severities: Story = () => (
  <div className="grid max-w-2xl gap-3">
    <ApprovalCard
      severity="info"
      title="Run a new tool?"
      request="Bash · git status"
      description="The agent wants to use a tool it has not used in this session yet."
      onApprove={() => undefined}
      onDeny={() => undefined}
      onAlways={() => undefined}
    />
    <ApprovalCard
      severity="warning"
      title="Edit outside the workspace?"
      request="Edit · ~/.zshrc"
      description="This file is outside the project directory."
      onApprove={() => undefined}
      onDeny={() => undefined}
    />
    <ApprovalCard
      severity="destructive"
      title="Run destructive command?"
      request="Bash · rm -rf node_modules"
      description="This will permanently delete files."
      details={
        <code className="text-code-sm block font-mono whitespace-pre">
          $ rm -rf node_modules $ pnpm install --frozen-lockfile
        </code>
      }
      onApprove={() => undefined}
      onDeny={() => undefined}
    />
  </div>
);

export const SendFails: Story = () => (
  <div className="max-w-2xl">
    <ApprovalCard
      title="Publish the package?"
      request="npm publish"
      description="Press Approve to see a failure, and Deny to see the card wait."
      onApprove={() => Promise.reject(new Error("The connection dropped"))}
      onDeny={() => new Promise(() => undefined)}
    />
  </div>
);

export const LongRequest: Story = () => (
  <div className="max-w-2xl">
    <ApprovalCard
      title="Delete the build output of every service in the workspace before the next release?"
      request="rm -rf /home/dev/projects/company/platform/services/payments/internal/reconciliation/dist"
      requestedBy={{ name: "Release bot of the payments team" }}
      onApprove={() => undefined}
      onDeny={() => undefined}
      onAlways={() => undefined}
    />
  </div>
);
