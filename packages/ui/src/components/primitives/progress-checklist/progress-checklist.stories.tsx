import type { Story } from "@ladle/react";
import { ProgressChecklist } from "./progress-checklist.js";

export default { title: "Primitives / Files / ProgressChecklist" };

export const Default: Story = () => (
  <ProgressChecklist
    className="max-w-sm"
    title="Progress"
    steps={[
      { id: "1", label: "Create subfolders in the screenshots folder", status: "done" },
      {
        id: "2",
        label: "Move the images to the right subfolders",
        status: "running",
        progress: 0.4,
      },
      { id: "3", label: "Check the final result", status: "pending" },
      { id: "4", label: "Optional cleanup", status: "skipped" },
    ]}
  />
);

export const Empty: Story = () => (
  <ProgressChecklist className="max-w-sm" title="Progress" steps={[]} />
);
