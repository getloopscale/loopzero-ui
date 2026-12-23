import type { Story } from "@ladle/react";
import { ProjectSwitcher } from "./project-switcher.js";

export default { title: "Primitives / App Chrome / ProjectSwitcher" };

export const States: Story = () => (
  <div className="border-border/40 bg-card grid max-w-xs gap-4 rounded-xl border p-4">
    <ProjectSwitcher
      workspace="acme-web"
      branch="claude/alignment-grid"
      status="running"
      onClick={() => undefined}
    />
    <ProjectSwitcher workspace="loopcode" branch="main" status="idle" onClick={() => undefined} />
    <ProjectSwitcher workspace="ledger-svc" branch="fix/race-condition" status="error" />
    <ProjectSwitcher workspace="offline-repo" status="offline" />
    <ProjectSwitcher workspace="custom" brand="θ" branch="dev" status="idle" />
  </div>
);

export const Interactive: Story = () => (
  <div className="border-border/40 bg-card max-w-xs rounded-xl border p-2">
    <ProjectSwitcher
      workspace="acme-web"
      branch="claude/alignment-grid"
      status="running"
      onClick={() => alert("open project picker")}
    />
  </div>
);

export const DisabledAndLong: Story = () => (
  <div className="border-border/40 bg-card grid max-w-xs gap-2 rounded-xl border p-2">
    <ProjectSwitcher workspace="acme-web" branch="main" onClick={() => undefined} disabled />
    <ProjectSwitcher
      workspace="company-platform-payments-reconciliation"
      branch="claude/long-branch-name-that-does-not-fit-in-the-sidebar"
      status="error"
      onClick={() => undefined}
    />
  </div>
);
