---
"loopzero-ui": minor
---

Quieter cards and messages. The brand color now marks the selected item, what is running, links and focus. Icons, tags, file cards, diff headers and the badge of a prompt are neutral, and the buttons that add a hook, a rule, a job or a server look like the primary `Button`. `ChatMessage` with `variant="contained"`, system messages and `SubAgentDispatch` no longer have a thick colored left edge. `Alert` and `Toast` of kind `info` use the info color.

Space separates pieces of metadata, and the new `MetaLine` does that for the facts you pass in `items`. Catalogues that copied the middle dot from `mcpServerList.*`, `modelCard.cutoff`, `costMeter.overBudget` or `tokenUsageChart.total` can drop it too.

`CostMeter` writes the cents of amounts under $100 in full. Lists explain what they are for when empty and leave out the count of 0. `MCPServerCard` shows the message of a disconnected server as an error and no longer offers to disconnect it. `CronJobCard` shows the prompt in the interface font and the result of a failed run as an error.

Radio buttons, date and time pickers and scrollbars drawn by the browser follow the dark theme. `Whiteboard` keeps its lines visible on a background of its own, and the progress bar of `SlideDeck` follows the theme.
