---
"loopzero-ui": minor
---

The default look follows the LoopScale brand in details that had drifted. No export or prop changed.

- The sparkle icon no longer stands for AI. A model shows a chip, an agent shows a bot, a system prompt shows a scroll, and the "smart" and agent badges are text only.
- Uppercase labels are set in the mono font in `Badge`, `Table`, `Sidebar`, `DropdownMenu`, `TerminalPanel`, `RunningTasksPanel`, `RecentFoldersList`, `ModelEffortPicker`, `ChoicePrompt`, `MultiSelectPrompt` and the tool calls of `AgentToolRenderer`. A badge gets a little wider.
- Bold text stops at weight 600.
- `Badge.Dot` with `pulse` fades instead of spreading a halo. The `animate-pulse-glow` utility is still there.
- `Progress`, `CostMeter`, `ContextWindowBar` and `ProgressChecklist` move the fill of the bar with a transform instead of animating its width. A test that reads `style.width` on the fill has to read the progressbar's `aria-valuenow`.
- "Copied!" is now "Copied", and a cost over its budget reads "120% of budget · over".
