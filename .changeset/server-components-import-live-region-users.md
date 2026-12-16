---
"loopzero-ui": patch
---

A Server Component can import `AgentStreaming` and the other components that use the live region context, from the package root or from their subpaths, and `next build` no longer fails with `createContext is not a function` ([#38](https://github.com/getloopscale/loopzero-ui/issues/38)). `AgentStreaming`, `AgentStartingState`, `AgentErrorCard`, `AutoCompactNotice`, `Skeleton` and `TerminalPanel` now ship as client components. The module that holds the live region context is a client module, so `ChatThread`, `AgentStream` and `AgentToolRenderer` load on the server again, and the package root creates the i18n context on first use instead of when it loads. The `loopzero-ui/slide/plugins/mermaid` entry keeps its `"use client"` directive too.
