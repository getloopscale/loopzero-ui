import type { Story } from "@ladle/react";
import { MetaLine } from "./meta-line.js";

export default { title: "Primitives / Foundations / MetaLine" };

export const Default: Story = () => (
  <div className="grid max-w-xs gap-4">
    <div>
      <p className="text-body-sm text-foreground">Weekly report</p>
      <p className="text-label text-muted-foreground">
        <MetaLine items={["writer", "2 min", "Dec 5, 10:20"]} />
      </p>
    </div>
    <div>
      <p className="text-body-sm text-foreground">Site audit</p>
      <p className="text-label text-muted-foreground">
        <MetaLine
          items={[
            "crawler",
            "38 pages",
            "Started Dec 5, 10:20",
            <span key="failed" className="text-destructive">
              3 pages failed
            </span>,
          ]}
        />
      </p>
    </div>
  </div>
);
