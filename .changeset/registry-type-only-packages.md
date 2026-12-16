---
"loopzero-ui": patch
---

The `markdown`, `slide` and `slide-plugin-*` registry items install `@types/hast` and `@types/mdast` as devDependencies instead of the npm packages `hast` and `mdast`, which are unrelated to the code and pulled an old dependency tree into the app ([#41](https://github.com/getloopscale/loopzero-ui/issues/41)).
