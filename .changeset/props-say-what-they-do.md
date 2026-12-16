---
"loopzero-ui": patch
---

Seven props describe what the components do ([#17](https://github.com/getloopscale/loopzero-ui/issues/17)): `AgentComposer.resolveInsertText` keeps a label that already starts with the trigger, `AgentEvent.defaultOpen` sets only the initial state, `HookConfig.title` and `MemoryEditor.title` default to "Hooks" and "Memory", `Slide.markdown` points to the Markdown image syntax because a raw `<img>` is stripped, `SlideDeck.deckId` falls back to React's `useId()`, and `TokenUsageChart.maxBars` caps periods, two bars each with `splitSeries`.
