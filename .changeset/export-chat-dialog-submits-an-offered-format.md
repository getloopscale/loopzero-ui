---
"loopzero-ui": patch
---

`ExportChatDialog` always selects and submits a format from `availableFormats` ([#23](https://github.com/getloopscale/loopzero-ui/issues/23)). When the list changes so that it no longer offers the current choice, such as a dialog that mounts closed and opens with `["json"]` only, the first offered format is checked and `onExport` gets it, instead of `"markdown"`.
