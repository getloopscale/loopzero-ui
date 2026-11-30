---
type: Design Principle
title: LoopScale, the identity and its guardrails
description: What the LoopScale brand commits to visually in this package, and the explicit list of aesthetics it refuses.
tags: [design-system, identity, principles, brand]
sources:
  - id: tokens
    resource: "src/styles/tokens.css"
  - id: theme
    resource: "src/themes/loopscale.ts"
status: stable
---

# Identity

The default theme is **`loopscale`**, the LoopScale brand. It is built from ink and paper
neutrals and one brand color, lime `#C4E34F`. Every component renders in it with no
configuration. The other bundled themes are opt-in; see
[`/design-system/themes.md`](/design-system/themes.md).

| Role | Light (paper) | Dark (ink) |
| --- | --- | --- |
| `background` | `#F4F3EF` | `#111415` |
| `card` | `#FBFAF7` | `#181C1D` |
| `border` | `#DCDAD3` | `#2A3032` |
| `foreground` | `#16191A` | `#E7E6E0` |
| `muted-foreground` | `#5A615F` | `#9BA29F` |
| `primary` | `#556B00` (olive) | `#C4E34F` (lime) |
| `accent` | `#C4E34F`, ink `#111415` text | `#C4E34F`, ink `#111415` text |
| `success` | `#1F7A4F` | `#5DB98A` |
| `warning` | `#7A6200` | `#E6C84F` |
| `destructive` | `#B3372A` | `#E8705F` |
| `info` | `#2C5E99` | `#7FA8D9` |

`primary` is the brand color where it has to work as text: lime on ink, and its dark olive on
paper, because lime on paper falls below 2:1. `accent` is lime as a fill, always with ink text
on top. Every text pair reaches WCAG AA (4.5:1) in both modes.

Type is **Hanken Grotesk** for interface text and headings and **JetBrains Mono** for code and
labels. See [`/design-system/typography.md`](/design-system/typography.md).

Radii are `sm` 4px, `md` 7px, `lg` 10px (also `xl`, `2xl` and `--radius`) and `full` 999px.

# Do

- Let the neutrals carry the screen. Lime covers a small fraction of any view.
- Use `accent` (the lime fill) for the one highlighted action on a screen.
- Put a text label next to every status color. Lime sits between the warning yellow and the
  success green in hue, so color alone never carries state.
- Use weight 600 for headings and 400 for body text.
- Build depth from the two background steps (`background`, `card`) and a 1px `border`.

# Don't

| Refused | Why |
| --- | --- |
| Shadows, glows and gradient backgrounds | Surfaces are flat. The `--shadow-*` tokens are `none`. |
| A second accent color | Lime is the only brand color. |
| Lime as body text on paper, or as a large background area | It has no contrast on paper and loses its meaning when it covers the screen. |
| Lime to signal success | Success has its own green. |
| Pure `#000000` backgrounds or pure `#FFFFFF` text on ink | Ink and bone avoid halation in long sessions. |
| Third-party fonts competing with the brand pair (Inter, Roboto, Space Grotesk) | Hanken Grotesk and JetBrains Mono cover text, headings, code and labels. |
| `backdrop-filter: blur(...)` on any surface | A named principle with its own concept, see [`/design-system/anti-glass.md`](/design-system/anti-glass.md). |

# Background utilities

Opt-in decorative utilities. The brand screens do not need them.

```css
.bg-dotted-brand         /* subtle dot grid, 8% primary opacity */
.bg-dotted-brand-strong  /* dot grid, 16% primary opacity */
.bg-hero-glow            /* radial primary halo, top-right anchor */
.bg-paper-grain          /* SVG noise filter, ~18% opacity */
.text-balance            /* text-wrap: balance */
```

All four decorative utilities opt out of Windows High Contrast Mode via
`forced-color-adjust: none`, because they are visual flourish, not semantic content. See
[`/decisions/adr-0008-forced-colors-whcm-support.md`](/decisions/adr-0008-forced-colors-whcm-support.md).

The earlier design directions this package went through are recorded in
[`/history/design-directions-2026-05.md`](/history/design-directions-2026-05.md).
