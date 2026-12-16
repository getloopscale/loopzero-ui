---
"loopzero-ui": patch
---

The `fade` and `slide` transitions of `SlideDeck` animate again ([#22](https://github.com/getloopscale/loopzero-ui/issues/22)). Their keyframes now come with `loopzero-ui/styles.css` and `loopzero-ui/styles-v3-legacy.css`, so an app that imports either one gets them, and an app that builds its own stylesheet can import `loopzero-ui/slide-deck/transitions.css`. Reduced motion still turns them off.
