import type { Story } from "@ladle/react";
import { Button } from "../button/index.js";
import { ArtifactPreview } from "./artifact-preview.js";

export default { title: "Primitives / Files / ArtifactPreview" };

export const Spreadsheet: Story = () => (
  <ArtifactPreview
    className="h-[420px] w-full max-w-3xl"
    title="expense-report · XLSX"
    source="Google Drive · synced 2m ago"
    onRefresh={() => undefined}
    onMaximize={() => undefined}
    onClose={() => undefined}
    tabs={
      <>
        <Button size="sm" variant="ghost">
          Expense Report
        </Button>
        <Button size="sm" variant="ghost">
          Currency Summary
        </Button>
      </>
    }
  >
    <div className="text-code-sm min-w-[32rem] p-4 font-mono">
      <header className="border-border/40 mb-2 grid grid-cols-5 gap-3 border-b pb-1 font-bold">
        <span>Date</span>
        <span>Vendor</span>
        <span>Category</span>
        <span>Amount</span>
        <span>Currency</span>
      </header>
      {[
        ["07-Oct-16", "Westin", "Hotel", "270.00", "USD"],
        ["16-Oct-16", "Taxi Receipt", "Travel", "10.00", "USD"],
        ["16-Dec-14", "Ping Pong", "Meal", "185.00", "USD"],
      ].map((row) => (
        <div
          key={`${row[0]}-${row[1]}`}
          className="border-border/20 grid grid-cols-5 gap-3 border-b py-1"
        >
          {row.map((cell, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed sample data
            <span key={`${row[0]}-${i}`}>{cell}</span>
          ))}
        </div>
      ))}
    </div>
  </ArtifactPreview>
);

export const States: Story = () => (
  <div className="grid max-w-3xl gap-4">
    <ArtifactPreview className="h-40" title="Nothing generated yet" />
    <ArtifactPreview
      className="h-48"
      title="quarterly-report-with-a-long-name-that-has-to-be-cut-somewhere.pdf"
      source="Press Refresh to see a failure"
      onRefresh={() => Promise.reject(new Error("The file was moved or deleted."))}
    >
      <p className="p-4">Last version</p>
    </ArtifactPreview>
  </div>
);
