---
"loopzero-ui": patch
---

`Slide` uses the `theme` from the slide's YAML frontmatter when the `theme` prop is not given, and the prop still wins when it is ([#33](https://github.com/getloopscale/loopzero-ui/issues/33)). The frontmatter `lang` now becomes the slide's `lang` attribute, so a screen reader reads the slide in that language.
