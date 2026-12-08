---
type: Migration Guide
title: "Migration — loopzero-ui v1 (the @getloopscale/ui split)"
description: The 54 components that moved to a separate package, the import rewrite, and the codemod that does it automatically.
tags: [migration, breaking-change, v1, getloopscale-ui, codemod]
sources:
  - id: guide
    resource: "archive:94d9b11:docs/migration/v1-getloopscale-ui-split.md"
  - id: codemod
    resource: "archive:94d9b11:codemod/split-getloopscale.mjs"
generated:
  by: "claude-code/opus-5"
  at: "2026-08-11"
status: stable
---

> Superseded in part. Since 0.3 the generic primitives are back in `loopzero-ui`; see
> [the 0.3 guide](/migrations/generic-primitives-move-in.md). The `split-getloopscale` codemod
> named below is no longer shipped.

# What changed

**BREAKING.** The 54 non-AI components — generic primitives, cloud/PaaS composites, and the
design-system foundation — moved to the new **`@getloopscale/ui`** package. `loopzero-ui` is now
AI-exclusive and **depends on** `@getloopscale/ui`.

AI components (`AgentEvent`, `ToolCall`, `ChatMessage`, …) stay in `loopzero-ui`.

The strategic reasoning behind the split is
[`/history/ai-exclusive-pivot.md`](/history/ai-exclusive-pivot.md).

# Who does what

| You | Action |
| --- | --- |
| Import only AI components | **Nothing.** Your imports are unchanged. |
| Import any moved component | Add the dependency and re-point those imports. |
| Copy-paste from the registry | Registry entries now cross-reference `@getloopscale/ui` URLs, which resolve automatically. |

# Migrate

```bash
npm i @getloopscale/ui
```

```diff
- import { Button, Card, AgentEvent } from "loopzero-ui";
+ import { AgentEvent } from "loopzero-ui";
+ import { Button, Card } from "@getloopscale/ui";
```

## Codemod

```bash
node node_modules/loopzero-ui/codemod/split-getloopscale.mjs $(git ls-files "*.ts" "*.tsx")
```

The codemod splits mixed import statements automatically. Review the diff — it rewrites
imports, it does not verify that the resulting component usage still typechecks.

# Moved components

Import these from `@getloopscale/ui`:

`account-menu`, `action-bar`, `alert`, `avatar`, `badge`, `button`, `card`, `checkbox`,
`code-block`, `command-palette`, `confirm-dialog`, `copy-button`, `danger-zone`,
`data-table`, `deployment-row`, `dialog`, `domain-config`, `dropdown-menu`, `empty-state`,
`env-var-editor`, `form-field`, `input`, `label`, `login-split`, `metric-card`,
`metrics-panel`, `page-shell`, `pagination`, `pin-input`, `plan-badge`, `preview-env-card`,
`progress`, `project-card`, `radio-group`, `rollback-ui`, `scroll-area`, `select`, `sheet`,
`sidebar`, `skeleton`, `social-auth-row`, `stat-tile`, `status-dot`, `status-indicator`,
`switch`, `table`, `tabs`, `task-header`, `textarea`, `timestamp`, `toast`, `tooltip`,
`topnav`, `update-banner`

# One component that did not move

`BuildLogStream` is cloud-ops-shaped but **stayed** in `loopzero-ui`, because it renders
agent and build output — an AI-coworker surface. A PaaS dashboard consumes both packages.

# Why two packages

`loopzero-ui` is the AI-native product, published unscoped like every `loopzero-*` package.
`@getloopscale/ui` is the neutral, community-facing
generic layer that `loopzero-ui` builds on — Apache-2.0, usable standalone, outside any paid
funnel.

The split is **deliberate**, and folding `@getloopscale/ui` into `loopzero-ui` was
explicitly considered and rejected: the two-package split signals neutrality, and renaming a
published package is costly churn with no consumer benefit at current adoption.

# Foundation

`@getloopscale/ui` carries the design-system foundation — `lib/cn.ts`,
`styles/tailwind-preset.ts`, `themes/`, `ThemeProvider`, and the shared libraries the
primitives use (`safe-href`, `live-region-context`, `env`). `loopzero-ui` consumes it rather
than duplicating it.

This means the design-system concepts in this bundle — [tokens](/design-system/color-tokens.md), [typography](/design-system/typography.md), [themes](/design-system/themes.md) — describe
tokens that physically live in `@getloopscale/ui`. They are documented here because
`loopzero-ui` components consume them and are judged against them by the
[quality gates](/quality-gates/gate-catalog.md).
