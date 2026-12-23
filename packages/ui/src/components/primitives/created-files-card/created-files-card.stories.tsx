import type { Story } from "@ladle/react";
import { FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "../button/index.js";
import { CreatedFilesCard } from "./created-files-card.js";

export default { title: "Primitives / Files / CreatedFilesCard" };

export const Default: Story = () => (
  <CreatedFilesCard
    className="max-w-xl"
    files={[
      {
        id: "1",
        name: "expense-report.xlsx",
        icon: FileSpreadsheet,
        size: "42 KB",
        destination: "Google Drive · /Reports",
        href: "#",
      },
      {
        id: "2",
        name: "summary.md",
        icon: FileText,
        size: "3 KB",
        destination: "Local · ~/Downloads",
      },
    ]}
    cta={<Button size="sm">Open all</Button>}
  />
);

export const Edited: Story = () => (
  <CreatedFilesCard
    className="max-w-xl"
    variant="edited"
    headerAggregate={{ additions: 34, deletions: 3 }}
    ctaPlacement="header"
    cta={
      <Button size="sm" variant="secondary">
        Review
      </Button>
    }
    files={[
      { id: "1", name: "agents/support-agent.ts", additions: 12, deletions: 3 },
      {
        id: "2",
        name: "agents/tools/a-very-long-directory-name/lookup-customer-by-phone.ts",
        additions: 22,
        deletions: 0,
      },
    ]}
  />
);

export const Empty: Story = () => <CreatedFilesCard className="max-w-xl" files={[]} />;
