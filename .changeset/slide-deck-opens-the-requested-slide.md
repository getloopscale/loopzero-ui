---
"loopzero-ui": patch
---

`SlideDeck` opens the slide the page asked for. A Markdown deck opened at `#/2` shows slide 2 and keeps the hash, and with an empty hash it opens `initialIndex` and writes that slide to the hash, instead of opening slide 1 and replacing the hash with `#/1` ([#20](https://github.com/getloopscale/loopzero-ui/issues/20)). A server-rendered deck opened at `#/2` now hydrates the server HTML and then moves to slide 2, where React used to report a hydration mismatch and rebuild the deck ([#21](https://github.com/getloopscale/loopzero-ui/issues/21)).
