import type { Story } from "@ladle/react";
import { useState } from "react";
import { FolderContextCard } from "./folder-context-card.js";

export default { title: "Primitives / Files / FolderContextCard" };

export const Tree: Story = () => (
  <FolderContextCard
    className="max-w-sm"
    title="screenshots"
    entries={[
      {
        id: "folder",
        name: "screenshots",
        kind: "folder",
        open: true,
        children: [
          { id: "claude", name: "Instructions · CLAUDE.md", kind: "file" },
          {
            id: "draft",
            name: "Drafts",
            kind: "folder",
            open: true,
            children: [
              { id: "p1", name: "2026_05_13.png", kind: "file" },
              { id: "p2", name: "2026_05_14.png", kind: "file" },
            ],
          },
          { id: "out", name: "Project A", kind: "folder" },
        ],
      },
    ]}
  />
);

export const Interactive: Story = () => {
  const [open, setOpen] = useState(true);
  return (
    <FolderContextCard
      className="max-w-sm"
      title="Project files"
      onEntryClick={() => setOpen((value) => !value)}
      entries={[
        {
          id: "src",
          name: "src",
          kind: "folder",
          open,
          children: [{ id: "index", name: "index.ts", kind: "file" }],
        },
        {
          id: "long",
          name: "a-file-name-that-is-much-longer-than-the-card-it-sits-in.config.json",
          kind: "file",
        },
      ]}
    />
  );
};

export const Empty: Story = () => (
  <FolderContextCard className="max-w-sm" title="Project files" entries={[]} />
);
