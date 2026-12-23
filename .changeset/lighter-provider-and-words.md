---
"loopzero-ui": minor
---

`loopzero-ui/theme` is a new entry with the LoopScale theme, `ThemeProvider`, `ThemeScript`, `useTheme` and `defineTheme`, and nothing else. An app that mounts its own toasts imports the brand from there.

An app that renders a component without `I18nProvider` no longer downloads the Swedish words, about 11 kB compressed. `ThemeProvider` from `loopzero-ui/provider` weighs 5 kB compressed instead of 50, because a bundler can now drop the toasts next to it.

`lucide-react` is accepted from 1.16, so an installer that waits a week before it takes a new release can resolve the package.
