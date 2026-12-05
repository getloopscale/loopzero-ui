---
"loopzero-ui": minor
---

`loopzero-ui/provider` exports `LoopZeroUIProvider`, `ThemeProvider`, `ThemeScript`, `useTheme`, `defineTheme`, `builtinThemes` and `loopscale` without the rest of the package. The root entry also loads the slide and whiteboard schemas, which build zod objects when the module runs, so an app that wraps itself in the provider through the root ships zod on every page. Import the provider from `loopzero-ui/provider` to leave that out.
