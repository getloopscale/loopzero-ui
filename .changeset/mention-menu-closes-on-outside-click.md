---
"loopzero-ui": patch
---

`MentionMenu` calls `onClose` when the pointer goes down outside the open menu, as its prop description says ([#26](https://github.com/getloopscale/loopzero-ui/issues/26)). Before, only Escape dismissed it. A press inside the menu still leaves it open.
