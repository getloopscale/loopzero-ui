---
"loopzero-ui": minor
---

The generic primitives are part of `loopzero-ui`, and `@getloopscale/ui` is no longer a peer dependency. `Button`, `Input`, `Textarea`, `Label`, `FormField`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Dialog`, `Sheet`, `DropdownMenu`, `Tooltip`, `Toast`, `Toaster`, `useToast`, `Alert`, `Badge`, `Card`, `Progress`, `Sidebar`, `TopNav`, `DataTable`, `CodeBlock`, `CopyButton` and `TaskHeader` keep their names and props and are exported from the package root and from their own subpaths (`loopzero-ui/button` and so on). They come from `@getloopscale/ui` 0.38.0, which was published under Apache-2.0; `NOTICE` records the origin.

An app that imported these from `@getloopscale/ui` moves its imports with `node node_modules/loopzero-ui/codemod/primitives-to-loopzero-ui.mjs <files>`. The codemod splits a mixed import, leaves names that did not move where they were, and reports how many files it changed. The old `split-getloopscale` codemod is removed. Cloud and PaaS dashboard components and the auth screens are not part of this package, and the `login` and `loopcode-shell` example screens are gone with them.
