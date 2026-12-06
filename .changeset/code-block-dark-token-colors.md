---
"loopzero-ui": patch
---

`CodeBlock` shows the dark theme's token colors when an ancestor has the `.dark` class (#2). Shiki wrote the dark color as `--shiki-dark` and no shipped CSS read it, so code on a dark page kept the light palette. `tokens.css`, which `styles.css`, `styles-v3-legacy.css` and `preset.css` import, now switches `CodeBlock` tokens to `--shiki-dark` under `.dark`. Slides highlighted by the Shiki plugin are not affected.
