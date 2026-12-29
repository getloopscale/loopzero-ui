import { describe, expect, it } from "vitest";
import { exampleCode } from "./example-code";
import { catalog, demoNames, loadDemos, loadSource, unlisted } from "./stories";

const FILE = `import type { Story } from "@ladle/react";
import { Trash2, X } from "lucide-react";
import { Button } from "../../primitives/button/index.js";
import type { UIMessage } from "../../../types/chat.js";
import { Badge, type BadgeTone } from "./badge.js";

export default { title: "Primitives / Badge" };

/** Shown by both examples. */
const TONES: BadgeTone[] = ["info"];
const TEXT = \`
const UNUSED = 1;
\`;

export const Tones: Story = () => (
  <>
    {TONES.map((tone) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: never moves
      <Badge key={tone} tone={tone} />
    ))}
  </>
);

export const Removable: Story = () => (
  <Button>
    <X />
    {TEXT}
  </Button>
);
`;

describe("exampleCode", () => {
  it("keeps the chosen example with only what it uses", () => {
    expect(
      exampleCode(FILE, "badge", "Tones"),
    ).toBe(`import { Badge, type BadgeTone } from "loopzero-ui/badge";

/** Shown by both examples. */
const TONES: BadgeTone[] = ["info"];

export const Tones = () => (
  <>
    {TONES.map((tone) => (
      <Badge key={tone} tone={tone} />
    ))}
  </>
);
`);
  });

  it("imports other components from the package", () => {
    const code = exampleCode(FILE, "badge", "Removable");
    expect(code).toContain('import { X } from "lucide-react";');
    expect(code).toContain('import { Button } from "loopzero-ui/button";');
    expect(code).toContain("const UNUSED = 1;\n`;");
    expect(code).not.toContain("TONES");
  });

  it("does not take a prop, a key or a word in a text for a declaration", () => {
    const file = `import { List } from "./list.js";

const items = [1];
const label = "items";

export const Empty: Story = () => <List items={[]} title="A label" options={{ label: 2 }} />;
`;
    expect(exampleCode(file, "list", "Empty")).toBe(`import { List } from "loopzero-ui/list";

export const Empty = () => <List items={[]} title="A label" options={{ label: 2 }} />;
`);
  });

  it("takes a spread for a use", () => {
    const file = `const BASE = { size: 1 };

export const Large: Story = () => <Box {...BASE} />;
`;
    expect(exampleCode(file, "box", "Large")).toContain("const BASE = { size: 1 };");
  });

  it("refuses an example that the file does not have", () => {
    expect(() => exampleCode(FILE, "badge", "Missing")).toThrow("Missing");
  });
});

describe("the catalog", () => {
  it("lists every component with a demo", () => {
    expect(unlisted).toEqual([]);
  });

  it("lists each component once", () => {
    expect(new Set(catalog.map((item) => item.name)).size).toBe(catalog.length);
  });

  it("turns every example into code that stands outside this repository", async () => {
    const wrong: string[] = [];
    for (const item of catalog) {
      const source = await loadSource(item.path);
      for (const demo of demoNames(await loadDemos(item.path))) {
        const code = exampleCode(source, item.name, demo);
        if (/ from "(\.|@ladle)/.test(code)) wrong.push(`${item.name}/${demo}`);
      }
    }
    expect(wrong).toEqual([]);
  }, 60_000);
});
