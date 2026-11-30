---
type: Token Reference
title: Color tokens — the four semantic groups
description: Every color token loopzero-ui defines, grouped by intent, in the canonical OKLCH format with the legacy HSL values that preceded it.
tags: [design-system, tokens, color, oklch, semantic]
sources:
  - id: ds-doc
    resource: "archive:94d9b11:docs/design-system.md"
  - id: adr-0005
    resource: "archive:94d9b11:docs/adr/0005-oklch-as-canonical-color-format.md"
  - id: adr-0007
    resource: "archive:94d9b11:docs/adr/0007-status-semantic-tokens.md"
  - id: oklch-migration
    resource: "archive:94d9b11:docs/migration/hsl-to-oklch.md"
  - id: tokens-css
    resource: "src/styles/tokens.css"
generated:
  by: "claude-code/opus-5"
  at: "2026-08-11"
status: stable
---

# The rule that makes tokens matter

Components in `src/components/**` **must** consume semantic tokens. Literal Tailwind color
utility classes (`bg-emerald-500`, `text-red-600/40`, `border-amber-500`) are **banned in
source** and blocked by a build gate.[^adr-0007]

This is a correctness rule, not a style preference: `bg-emerald-500` resolves to a fixed
hex independent of the active theme, so switching from `loopscale` to `dracula`
silently fails to propagate. See
[`/decisions/adr-0004-no-literal-tailwind-colors.md`](/decisions/adr-0004-no-literal-tailwind-colors.md).

Choose the token that describes **intent**, not appearance. "What is this color *for*?"
never "what hue do I want?"

# Schema — the four groups

## 1. Brand

| Token | Role |
| --- | --- |
| `--primary` | The brand color where it works as text: links, focus, selected state |
| `--primary-deep` | Pressed state |
| `--primary-glow` | Hover halo |
| `--primary-foreground` | Text on primary |
| `--accent` | Lime fill for the one highlighted action on a screen, always with `--accent-foreground` (ink) on top |
| `--accent-deep` | Deep accent |
| `--accent-foreground` | Text on accent |

`--primary-deep`, `--primary-glow`, and `--accent-deep` are **optional** on `ColorScale`.
When omitted they derive algorithmically in CSS — see
[`/decisions/adr-0006-algorithmic-tonal-derivations.md`](/decisions/adr-0006-algorithmic-tonal-derivations.md).

## 2. Surface

`--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`,
`--popover-foreground`, `--muted`, `--muted-foreground`, `--secondary`,
`--secondary-foreground`, `--border`, `--input`, `--ring`.

## 3. Action result (semantic)

The outcome of a **discrete operation**. "Form saved", "API failed", "Validation warning",
"Tip available".

`--success`, `--destructive`, `--warning`, `--info`, each with a `-foreground` companion.

## 4. Operational state (status)

The **liveness of a long-running system**. "Gateway online", "Gateway degraded".

`--status-online`, `--status-offline`, `--status-degraded`, `--status-info`, each with a
`-foreground` companion.

**Groups 3 and 4 are deliberately distinct.** Built-in themes initially mirror one onto
the other (online ← success, offline ← destructive, degraded ← warning), so behavior is
visually identical pre/post migration. The separation exists so a custom theme can make
"positive action green" differ from "system online green" without forking every component.
Rationale in [`/decisions/adr-0007-status-semantic-tokens.md`](/decisions/adr-0007-status-semantic-tokens.md).

# Canonical format: OKLCH

```css
--primary: oklch(0.866 0.174 120.3);   /* lime, #C4E34F */
--primary-foreground: #111415;
```

`COLOR_VALUE_PATTERN` (`src/themes/color-value-pattern.ts`) accepts OKLCH and oklab
(including relative-color syntax), hex, `rgb`/`rgba`, `hsl`/`hsla`, `lab`, `lch`, `color`,
**legacy HSL split** (`"262 83% 58%"` — backward compat), `var(--token)` references, and
the CSS keywords `transparent` / `currentColor`.

Alpha composition uses `color-mix(in oklch, var(--primary) 25%, transparent)`, **not**
`hsl(var(--primary) / 0.25)` — the latter breaks once `--primary` is OKLCH. Full rationale
and browser-support numbers in
[`/decisions/adr-0005-oklch-as-canonical-color-format.md`](/decisions/adr-0005-oklch-as-canonical-color-format.md);
the upgrade path is [`/migrations/hsl-to-oklch.md`](/migrations/hsl-to-oklch.md).

# Reference values: `loopscale`

The default theme stores plain hex values, which `COLOR_VALUE_PATTERN` accepts. These are the
LoopScale brand values; `tests/brand-tokens.test.ts` pins them.

## Light mode (paper)

```
--background:          #f4f3ef   /* paper */
--foreground:          #16191a   /* ink, 15.9:1 */
--card:                #fbfaf7   /* paper raised */
--popover:             #fbfaf7
--primary:             #556b00   /* lime as text on paper, 5.4:1 */
--primary-foreground:  #fbfaf7
--accent:              #c4e34f   /* lime fill */
--accent-foreground:   #111415   /* ink */
--muted-foreground:    #5a615f
--border:              #dcdad3
--ring:                #556b00
--success:             #1f7a4f
--warning:             #7a6200
--destructive:         #b3372a
--info:                #2c5e99
```

## Dark mode (ink)

```
--background:          #111415   /* ink */
--foreground:          #e7e6e0   /* bone, 14.8:1 */
--card:                #181c1d   /* ink raised */
--primary:             #c4e34f   /* lime, 12.7:1 */
--primary-foreground:  #111415
--accent:              #c4e34f
--accent-foreground:   #111415
--muted-foreground:    #9ba29f
--border:              #2a3032
--ring:                #c4e34f
--success:             #5db98a
--warning:             #e6c84f
--destructive:         #e8705f
--info:                #7fa8d9
```

`--primary` changes between modes and `--accent` does not: lime has no contrast as text on
paper, so the light theme uses its dark olive wherever the brand color has to be read.

# Migration cheat sheet

Replacing a literal Tailwind class means picking a group first.

| Literal | Action result | Operational state |
| --- | --- | --- |
| `bg-emerald-500`, `bg-green-500` | `bg-success` | `bg-status-online` |
| `bg-red-500`, `bg-rose-500` | `bg-destructive` | `bg-status-offline` |
| `bg-amber-500`, `bg-yellow-500` | `bg-warning` | `bg-status-degraded` |
| `bg-blue-500`, `bg-sky-500` | `bg-info` | `bg-status-info` |
| `bg-blue-500`, `bg-indigo-500` | `bg-primary` (brand surface) | — |
| `bg-gray-100`, `bg-slate-100` | `bg-muted` (neutral background) | — |
| `bg-gray-200`, `bg-zinc-200` | `bg-secondary` (neutral button) | — |

# Tailwind v4 indirection

`tokens.css` declares the runtime variables that `<ThemeProvider>` mutates at the
`[data-theme]` cascade. `tokens-v4.css` layers Tailwind v4 `@theme` aliases on top:

```css
@theme {
  --color-primary: var(--primary);
}
```

The v3 variable layer is deliberately preserved rather than renamed, because six component
files read `hsl(var(--primary))` directly and `<ThemeProvider>` injects the v3 vars at
runtime. The indirection costs one token resolution step. See
[RFC 0008 § follow-up D9](/rfcs/0008-vite-plugin-and-preset.md).
