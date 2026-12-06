---
"loopzero-ui": patch
---

`Markdown` and `parseMarkdownToReactSafe` now warn in development when the optional parser packages are missing (#3). The text still renders as plain text, and the console gets one message per page load that names the packages that failed to load and the `npm i` command for them. Before, the raw Markdown appeared with nothing in the console. Production builds stay silent.
