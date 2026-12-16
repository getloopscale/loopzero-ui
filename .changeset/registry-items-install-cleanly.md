---
"loopzero-ui": patch
---

Registry items compile after `shadcn add` with nothing else to install. `agent-streaming`, `agent-starting-state`, `build-log-stream`, `agent-error-card`, `auto-compact-notice`, `chat-thread` and `terminal-panel` now bring `live-region-context` with them ([#28](https://github.com/getloopscale/loopzero-ui/issues/28)). `agent-tool-renderer`, which `agent-stream` installs, imports `DataTable` from the copied `data-table` file instead of `compare-values`, and `markdown` declares `shiki`, brings the `env` helper it imports and no longer copies the unused `math` and `mermaid` files ([#29](https://github.com/getloopscale/loopzero-ui/issues/29)). An import from a component's `index.ts` now points at the file that defines each name, so items that import `Toaster` or `SlidePlugin` through a barrel get the right file too.
