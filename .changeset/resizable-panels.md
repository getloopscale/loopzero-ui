---
"loopzero-ui": minor
---

`ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` and `useDefaultLayout` lay out panes whose sizes the user drags (#10). The handle has `role="separator"`, takes focus, moves with the arrow keys and reports its position in `aria-valuenow`. `minSize`, `maxSize` and `defaultSize` take pixels as a number and percent as a string. `useDefaultLayout({ id })` keeps the layout in `localStorage` under that id, and with `panelIds` each set of rendered panes keeps its own layout, so a pane that is hidden and shown again comes back at its size. The group is built on `react-resizable-panels` 4, now a dependency, and is also available as `loopzero-ui/resizable`.
