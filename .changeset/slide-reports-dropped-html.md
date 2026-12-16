---
"loopzero-ui": patch
---

`parseSlide` reports raw HTML it drops ([#32](https://github.com/getloopscale/loopzero-ui/issues/32)). A slide with `<script>`, `<img>` or any other tag written as HTML now gets one `BANNED_TAG` error per tag name in `errors`, and `Slide` passes it to `onValidationError`. The tag is still left out of the rendered slide and the rest of the slide still renders.
