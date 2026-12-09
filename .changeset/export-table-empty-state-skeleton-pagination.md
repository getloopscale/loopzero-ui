---
"loopzero-ui": patch
---

`Table`, `EmptyState`, `Skeleton` and `Pagination` are exported from the package root and from `loopzero-ui/table`, `loopzero-ui/empty-state`, `loopzero-ui/skeleton` and `loopzero-ui/pagination`, with `TableProps`, `TableCellProps`, `TableHeaderCellProps`, `PaginationProps` and `computePageRange` (#11). They shipped in 0.3.0 without an export, so an app that used one of them from `@getloopscale/ui` could not drop the kit. `codemod/primitives-to-loopzero-ui.mjs` now moves these names too. `llms.txt` states the current version again; 0.3.0 shipped saying 0.2.1.
