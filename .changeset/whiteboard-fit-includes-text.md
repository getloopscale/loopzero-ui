---
"loopzero-ui": patch
---

`Whiteboard` with `fitOnLoad` keeps text labels inside the fitted view ([#39](https://github.com/getloopscale/loopzero-ui/issues/39)). The bounding box now counts each text element's width, height and alignment, estimated from its font size and longest line, where it used to count only the point where the text starts.
