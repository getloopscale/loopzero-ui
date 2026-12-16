---
"loopzero-ui": patch
---

`PermissionModal` calls `onDecide("denied")` for every Escape or overlay dismissal that ends an opening without a decision ([#27](https://github.com/getloopscale/loopzero-ui/issues/27)). When the parent closed the modal itself after a button decision, the next dismissal used to close it without calling `onDecide`.
