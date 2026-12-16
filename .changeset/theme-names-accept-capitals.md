---
"loopzero-ui": patch
---

`ThemeProvider` accepts every theme name that `defineTheme` accepts, capital letters included ([#36](https://github.com/getloopscale/loopzero-ui/issues/36)). A theme named `Corp` used to throw in development and, in production, to be written to the stylesheet as `invalid-theme`, so its colors never applied. `validateTheme` follows the same rule.
