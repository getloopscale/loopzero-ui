---
"loopzero-ui": patch
---

A saved theme other than LoopScale, such as Dracula, shows from the first paint instead of after hydration ([#35](https://github.com/getloopscale/loopzero-ui/issues/35)). `ThemeProvider` now renders its `<style id="loopzero-ui-theme-vars">` with the CSS variables of every theme it was given, so the element is part of the server HTML that `ThemeScript` relies on. It sits next to the provider's children instead of being appended to `<head>` after mount.
