---
type: Token Reference
title: Spacing, radii, and elevation tokens
description: The 4px spacing scale, the seven radius steps with their intended surfaces, and the theme-reactive shadow tokens.
tags: [design-system, tokens, spacing, radius, shadow]
sources:
  - id: ds-doc
    resource: "archive:94d9b11:docs/design-system.md"
  - id: tokens-css
    resource: "src/styles/tokens.css"
generated:
  by: "claude-code/opus-5"
  at: "2026-08-11"
status: stable
---

# Spacing

Base 4px. Tokens are `--space-N` where `N` is the value in pixels.

```
--space-1:   4px      --space-8:   32px
--space-2:   8px      --space-10:  40px
--space-3:  12px      --space-12:  48px
--space-4:  16px      --space-16:  64px
--space-5:  20px      --space-20:  80px
--space-6:  24px      --space-24:  96px
                      --space-32: 128px
```

Card padding at the default `md` density is `--space-5` (20px). See
[`/design-system/density.md`](/design-system/density.md).

# Radii

The LoopScale brand uses four radii: 4px, 7px, 10px and full. The larger steps resolve to 10px,
so a component that asks for `rounded-xl` or `rounded-2xl` still lands on the brand panel radius.

| Token | Value | Intended for |
| --- | --- | --- |
| `--radius-none` | 0px | (none) |
| `--radius-sm` | 4px | Chips, color swatches, dense tables |
| `--radius-md` | 7px | Buttons, inputs |
| `--radius-lg` | 10px | Panels, cards, terminals |
| `--radius-xl` | 10px | Same as `lg` |
| `--radius-2xl` | 10px | Same as `lg` |
| `--radius-full` | 999px | Status pills, badges |

`--radius: 10px` is also exposed bare, for shadcn compatibility.

# Elevation

Surfaces are flat. Depth comes from two background steps (`--background`, `--card`) and a 1px
`--border`. Every shadow token is `none` in both modes:

```
--shadow-sm:          none
--shadow-md:          none
--shadow-lg:          none
--shadow-glow:        none
--shadow-glow-strong: none
```

The tokens stay, so a component that reads `shadow-md` or `shadow-glow` keeps working, and a
theme that wants elevation can set them through `Theme.shadows`. Material-style heavy blur
shadows are a refused aesthetic; so is `backdrop-filter` on any surface
([`/design-system/anti-glass.md`](/design-system/anti-glass.md)).
