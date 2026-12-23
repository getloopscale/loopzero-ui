import type { Story } from "@ladle/react";
import { ToolResult } from "./tool-result.js";

export default { title: "Primitives / Agent / ToolResult" };

export const Variants: Story = () => (
  <div className="grid max-w-2xl gap-4">
    <section className="grid min-w-0 gap-1">
      <p className="text-label-caps text-muted-foreground font-mono break-all uppercase">text</p>
      <ToolResult>Operation completed successfully. 18 files processed in 1.2 seconds.</ToolResult>
    </section>
    <section className="grid min-w-0 gap-1">
      <p className="text-label-caps text-muted-foreground font-mono break-all uppercase">code</p>
      <ToolResult variant="code">
        {`$ pnpm test
✓ src/lib/cn.test.ts (5)
✓ src/components/primitives/button/button.test.tsx (10)
Test Files  22 passed
     Tests  122 passed`}
      </ToolResult>
    </section>
    <section className="grid min-w-0 gap-1">
      <p className="text-label-caps text-muted-foreground font-mono break-all uppercase">json</p>
      <ToolResult variant="json">
        {`{
  "id": "dpl_8f3jka",
  "status": "live",
  "url": "https://acme-api.getloopscale.com",
  "duration_ms": 24700
}`}
      </ToolResult>
    </section>
  </div>
);
