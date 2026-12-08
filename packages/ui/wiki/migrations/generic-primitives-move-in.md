---
type: Migration Guide
title: "Migration: loopzero-ui 0.3 (the generic primitives move in)"
description: The generic primitives that lived in @getloopscale/ui are part of loopzero-ui, the peer dependency is gone, and a codemod points imports at the new home.
tags: [migration, getloopscale-ui, codemod, primitives]
sources:
  - id: codemod
    resource: "codemod/primitives-to-loopzero-ui.mjs"
  - id: notice
    resource: "NOTICE"
generated:
  by: "claude-code/opus-5"
  at: "2026-12-08"
status: stable
---

# What changed

`loopzero-ui` 0.3 ships the generic primitives it used to take from `@getloopscale/ui`, and
`@getloopscale/ui` is no longer a peer dependency. The framework depends on nothing outside it.

The components keep the names and props they had in `@getloopscale/ui` 0.38.0, the release
they were copied from under Apache-2.0 (see `NOTICE`): `Alert`, `Badge`, `Button`, `Card`,
`Checkbox`, `CodeBlock`, `CopyButton`, `DataTable`, `Dialog`, `DropdownMenu`, `FormField`,
`Input`, `Label`, `Progress`, `RadioGroup`, `Select`, `Sheet`, `Sidebar`, `Switch`,
`TaskHeader`, `Textarea`, `Toast`, `Toaster`, `useToast`, `Tooltip` and `TopNav`, with their
props types and variants.

Not part of `loopzero-ui`: the cloud and PaaS dashboard components (`DeploymentRow`,
`EnvVarEditor`, `ProjectCard` and the rest) and the auth screens. An app that uses them keeps
importing them from `@getloopscale/ui`.

# What to do

| You | Action |
| --- | --- |
| Import only agent components from `loopzero-ui` | Nothing. |
| Import generic primitives from `@getloopscale/ui` | Run the codemod, then remove `@getloopscale/ui` if nothing else imports it. |
| Import cloud-ops components from `@getloopscale/ui` | Run the codemod; it leaves those imports where they are. |

```bash
node node_modules/loopzero-ui/codemod/primitives-to-loopzero-ui.mjs $(git ls-files "*.ts" "*.tsx")
```

The codemod rewrites only the names listed above. A mixed import is split in two, the names
that did not move stay on `@getloopscale/ui`, and the output says how many files changed.

```diff
- import { Button, DeploymentRow } from "@getloopscale/ui";
+ import { DeploymentRow } from "@getloopscale/ui";
+ import { Button } from "loopzero-ui";
```

# CSS

`dist/components.css` is now compiled from this package's own sources. An app that imported
the kit's stylesheet only for the primitives can drop that import.
