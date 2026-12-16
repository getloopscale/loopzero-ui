---
"loopzero-ui": patch
---

`Whiteboard` calls `onValidationError` once per validation failure, as its prop description says, even when the parent passes a new callback on every render ([#40](https://github.com/getloopscale/loopzero-ui/issues/40)). A change to `data` that fails validation again is still reported.
