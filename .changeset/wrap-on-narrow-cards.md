---
"loopzero-ui": patch
---

Rows that wrap on a narrow card wrap again in an app that compiles its own Tailwind. The app's `flex-1` came after the kit's `basis-*` and cancelled it, so the text of `BotComputerPanel`, `Alert`, `TaskHeader`, `ModelCard`, `BotWorkReceipt` and eight more was squeezed beside the buttons instead of moving to its own line.
