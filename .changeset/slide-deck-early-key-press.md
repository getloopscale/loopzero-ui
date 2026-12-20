---
"loopzero-ui": patch
---

`SlideDeck` no longer drops a key pressed just as a Markdown deck finishes parsing. The deck learned its slide count and moved to its starting slide in an effect that ran after the slides rendered, so a Next pressed in between navigated a deck of zero slides or was undone by the jump to the start. The count and the starting slide now change in the same update as the slides (#44).
