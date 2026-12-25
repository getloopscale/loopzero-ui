---
"loopzero-ui": patch
---

`TopNav.ModeSwitcher` animates only its colors when the mode changes. It used to animate every property that changed, its shadow included.
