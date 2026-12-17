---
"loopzero-ui": minor
---

`ChatComposer` takes `variant="compact"`: the textarea starts at one row, grows with its text up to `composerMaxHeight(window.innerHeight)` (eight 24px lines, or 40% of the window when that is taller) and then scrolls. It has no divider above the action row, and the send button is round with an arrow that turns into a round Stop while `running`. `QuickActionChips` takes `variant="list"`, which draws the actions as full-width rows with an icon and one line of text. Both default to the current look (`"default"` and `"chips"`), so existing screens do not change. `ChatComposerVariant`, `QuickActionChipsVariant` and `composerMaxHeight` are exported.
