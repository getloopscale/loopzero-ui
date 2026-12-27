---
"loopzero-ui": minor
---

Quieter cards and messages. The brand color now marks the selected item, what is running, links and focus. Icons, tags, file cards, diff headers and the badge of a prompt are neutral, and the buttons that add a hook, a rule, a job or a server look like the primary `Button`. `ChatMessage` with `variant="contained"`, system messages and `SubAgentDispatch` no longer have a thick colored left edge, and a system message has a neutral background. `Alert` and `Toast` of kind `info` use the info color.

Space separates pieces of metadata, and the new `MetaLine` does that for the facts you pass in `items`. Catalogues that copied the middle dot from `mcpServerList.*`, `modelCard.cutoff`, `costMeter.overBudget` or `tokenUsageChart.total` can drop it too.

`CostMeter` writes the cents of amounts under $100 in full. Lists explain what they are for when empty and leave out the count of 0, as do `MentionMenu` and `TokenUsageChart`. `MCPServerCard` shows the message of a disconnected server as an error and no longer offers to disconnect it. `CronJobCard` shows the prompt in the interface font and the result of a failed run as an error.

Radio buttons, date and time pickers and scrollbars drawn by the browser follow the dark theme. `Whiteboard` keeps its lines visible on a background of its own, and the progress bar of `SlideDeck` follows the theme. Lists in a `Slide` keep their bullets and numbers in an app with a CSS reset, and `TaskHeader` moves the status under a long title on a narrow screen.
