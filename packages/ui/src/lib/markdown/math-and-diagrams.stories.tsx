import type { Story } from "@ladle/react";
import "katex/dist/katex.min.css";
import { CodeBlock } from "./code-block.js";
import { InlineCode } from "./inline-code.js";
import { MathBlock, MathInline } from "./math.js";
import { MermaidDiagram } from "./mermaid.js";

export default { title: "Composites / Display / MarkdownBlocks" };

export const Code: Story = () => (
  <div className="max-w-xl">
    <p>
      Open <InlineCode>packages/ui/src/components/primitives/button/button.tsx</InlineCode> first.
    </p>
    <CodeBlock
      language="ts"
      code={`// A comment, a string, a number and a line that is longer than the box
export async function deploy(name: string, retries = 3): Promise<Result> {
  const response = await fetch(\`https://api.example.com/deployments/\${name}?retries=\${retries}\`);
  return response.ok ? { status: "live" } : { status: "failed" };
}`}
    />
    <CodeBlock code="No language, no highlighting." />
  </div>
);

export const Formulas: Story = () => (
  <div className="max-w-xl">
    <p>
      The mean is <MathInline tex="\bar{x}" />.
    </p>
    <MathBlock tex="\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i = \frac{x_1 + x_2 + x_3 + x_4 + x_5 + x_6 + x_7 + \cdots + x_n}{n}" />
  </div>
);

export const Diagrams: Story = () => (
  <div className="max-w-xl">
    <MermaidDiagram
      source={"flowchart LR\n  A[Prompt] --> B[Plan] --> C[Build] --> D[Review] --> E[Release]"}
    />
    <MermaidDiagram source={"flowchart LR\n  A[Prompt --> B"} />
  </div>
);
