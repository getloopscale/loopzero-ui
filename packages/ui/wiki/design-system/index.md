# Design system: LoopScale

The normative design specification for `loopzero-ui`. Drift between these concepts and
`src/styles/tokens.css`, `src/styles/tailwind-preset.ts`, or `src/themes/*.ts` is a bug in
these concepts — the code is authoritative, and `validateDocsTypography` plus
`validateThemeContrast` enforce parts of the alignment mechanically.

| Concept | What it answers |
| --- | --- |
| [Identity](/design-system/loopscale-identity.md) | What the LoopScale brand is and what it deliberately is not. |
| [Color tokens](/design-system/color-tokens.md) | Every semantic token, the four color groups, and the OKLCH format. |
| [Typography](/design-system/typography.md) | Hanken Grotesk / JetBrains Mono and the type scale. |
| [Spacing, radii, elevation](/design-system/spacing-radii-elevation.md) | The 4px scale, the seven radii, the shadow tokens. |
| [Motion](/design-system/motion.md) | Easings, durations, the named motion patterns, reduced-motion. |
| [Density](/design-system/density.md) | `compact` / `comfortable` / `spacious` and why explicit `size` always wins. |
| [Themes](/design-system/themes.md) | The ten built-in themes, `ThemeProvider`, `defineTheme`, SSR. |
| [Accessibility](/design-system/accessibility.md) | WCAG targets, contrast gate, forced colors, tap targets. |
| [Anti-glass principle](/design-system/anti-glass.md) | Why no surface uses `backdrop-filter`. |

## The short version

The default theme is `loopscale`, the LoopScale brand: ink and paper neutrals and one brand
color, lime `#C4E34F`. `primary` is lime on ink and its dark olive `#556B00` on paper, where lime
has no contrast as text. `accent` is lime as a fill with ink text. Surfaces are flat, with depth
from two background steps and a 1px border. Hanken Grotesk for text and headings, JetBrains Mono
for code and labels. Dark is a full peer of light, and
[`prefers-color-scheme` is respected by default](/decisions/adr-0009-prefers-color-scheme-default.md).

Historical context for the earlier design directions sits in
[`/history/design-directions-2026-05.md`](/history/design-directions-2026-05.md) and
[`/history/competitor-design-audit-2026-05.md`](/history/competitor-design-audit-2026-05.md).
