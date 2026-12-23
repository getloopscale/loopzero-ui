---
"loopzero-ui": minor
---

`ChatComposer` and `AgentComposer` have one look: no divider, a round send button and a box that grows with its text up to `composerMaxHeight(window.innerHeight)`. `variant` only sets how tall it starts, two rows with `"default"` or one with `"compact"`, and `AgentComposer` now starts at one. `ModelSelector` takes `variant="quiet"`, the model name in small mono text for a composer's action row, and `ModelSelectorVariant` is exported. `ProgressChecklist` names the status of each step for screen readers (`statusLabels` translates the words) and reports the progress of the running step.

Fixes: Enter on an open `AgentComposer` menu picks the item without also sending it. A composer that was mounted hidden fits its text when it is shown. The Tailwind v3 preset no longer tints near-neutral colors pink. `Badge`, `DiffViewer` and the list `QuickActionChips` reach 4.5:1 in the default theme. Long titles in `TaskHeader` and labels in `RunningTasksPanel` wrap, long `DiffViewer` lines scroll, and `Sidebar` scrolls under its header and footer.
