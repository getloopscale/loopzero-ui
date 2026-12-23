---
"loopzero-ui": patch
---

An app that renders a component without `I18nProvider` no longer downloads the Swedish words, about 11 kB compressed. `ThemeProvider` from `loopzero-ui/provider` weighs 5 kB compressed instead of 50, because a bundler can now drop the toasts next to it.
