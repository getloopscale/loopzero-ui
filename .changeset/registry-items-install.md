---
"loopzero-ui": patch
---

`npx shadcn add` works again for every registry item that uses `env`, such as `chat-message` and `agent-stream`. In 0.12.0 it stopped on a dependency named `node:fs`. `slide`, `theme-provider`, `loopzero-ui-provider` and the Shiki plugin no longer install the whole `loopzero-ui` package, and the Markdown and slide items no longer install the deprecated `hast` and `mdast` packages.
