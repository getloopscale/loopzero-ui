---
"loopzero-ui": patch
---

`Progress`, `CostMeter`, `ContextWindowBar` and `ProgressChecklist` show the right share in an app that does not have the package's classes in its CSS. Since 0.13.0 the bar was drawn full there, whatever its value.
