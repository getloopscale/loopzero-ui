import type { Story } from "@ladle/react";
import { Markdown } from "./markdown.js";

const SOURCE = `# Untrusted markdown

A [safe link](https://example.com), a [relative link](/docs) and a [script link](javascript:alert(1)).

- GFM lists
- \`inline code\`

\`\`\`ts
const x = 1
\`\`\`
`;

export const Default: Story = () => <Markdown source={SOURCE} />;

export const HttpsOnly: Story = () => (
  <Markdown source="[http](http://e.com) and [https](https://e.com)" allowedProtocols={["https"]} />
);

const LONG = `# averyveryverylongunbrokenidentifier/with/a/path/that/does/not/wrap.tsx

See https://example.com/a-long-path-segment-a-long-path-segment-a-long-path-segment for more.

- averyveryverylongunbrokenidentifier/with/a/path/that/does/not/wrap.tsx

| Service | Region | Status | Requests | Errors | Latency |
| --- | --- | --- | --- | --- | --- |
| checkout-api | sa-east-1 | healthy | 128,440 | 12 | 48 ms |
`;

/** Long words break and a wide table scrolls, so the page never moves sideways. */
export const LongText: Story = () => <Markdown source={LONG} />;
