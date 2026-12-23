import type { Story } from "@ladle/react";
import { SessionListItem } from "./session-list-item.js";

export default { title: "Primitives / App Chrome / SessionListItem" };

export const States: Story = () => (
  <div className="border-border/40 bg-card grid max-w-xs gap-1 rounded-xl border p-2">
    <SessionListItem
      title="Build the alignment grid demo"
      status="running"
      mode="code"
      timestamp="now"
      active
    />
    <SessionListItem
      title="Integrate API client with retries"
      status="completed"
      mode="infra"
      timestamp="14m ago"
    />
    <SessionListItem
      title="Race condition in upload queue (very long title that will truncate gracefully)"
      status="failed"
      mode="code"
      timestamp="1h ago"
    />
    <SessionListItem
      title="Add keyboard shortcuts to command palette"
      status="queued"
      mode="chat"
      timestamp="yesterday"
    />
    <SessionListItem
      title="Explain Tree-Sitter integration"
      status="completed"
      mode="chat"
      timestamp="2d ago"
      unread={3}
    />
    <SessionListItem
      title="Cancelled refactor"
      status="cancelled"
      mode="infra"
      timestamp="3d ago"
    />
    <SessionListItem title="Release checklist" pinned status="failed" timestamp="1w ago" />
    <SessionListItem title="Imported session" timestamp="2w ago" unread={250} />
    <SessionListItem title="Archived by another person" status="completed" disabled />
  </div>
);
