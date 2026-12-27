---
"loopzero-ui": minor
---

Quieter cards and messages. `ChatMessage` with `variant="contained"`, system messages and `SubAgentDispatch` no longer have a thick colored left edge. `ModelCard`, `RuleCard`, `MCPServerCard` and `SkillCard` keep the brand color for the selected item only, and `ChannelCard` shows "Disconnect" in a neutral color. Pieces of metadata are separated by space, so custom catalogues that copied the middle dot from `mcpServerList.*`, `modelCard.cutoff`, `costMeter.overBudget` or `tokenUsageChart.total` can drop it too.

`CostMeter` writes the cents of amounts under $100 in full: "$42.20", where it showed "$42.2". `HookConfig` and `SessionTimeline` explain what they are for when empty and no longer add a "0" count. `MCPServerCard` shows the message of a disconnected server as an error and no longer offers to disconnect it. `CronJobCard` shows the prompt in the interface font, the result of a failed run as an error, and no dash when there is no next run.
