import type { Story } from "@ladle/react";

import { BranchIndicator } from "./branch-indicator.js";

export default { title: "Primitives / Agent / BranchIndicator" };

export const Counts: Story = () => (
  <div className="flex flex-wrap gap-3">
    <span className="min-w-0 [overflow-wrap:anywhere]">
      1: <BranchIndicator branchCount={1} />
    </span>
    <span className="min-w-0 [overflow-wrap:anywhere]">
      2: <BranchIndicator branchCount={2} />
    </span>
    <span className="min-w-0 [overflow-wrap:anywhere]">
      3: <BranchIndicator branchCount={3} />
    </span>
    <span className="min-w-0 [overflow-wrap:anywhere]">
      10: <BranchIndicator branchCount={10} />
    </span>
  </div>
);
