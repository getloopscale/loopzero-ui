# Visual regression tests

Phase 0 T0.1 / Phase 5 T5.3 (community-best-practices plan, ADR-0005/0009 cohort).

## Status

Infrastructure scaffolded:

- `playwright.config.ts` at the package root: Chromium only, viewport 1280×720,
  `animations: 'disabled'` (EC-2), per-pixel threshold 0.2 and `maxDiffPixels: 200`.
- `@playwright/test` installed as a dev dep.
- `tests/visual/` directory reserved for snapshot specs.

## Where the baselines come from

The committed PNGs are rendered inside Playwright's container image, the one the CI
`browser` job runs in. Both name it by digest (`.github/workflows/ci.yml` and the
`quality:visual:docker` script in `package.json`), and
`scripts/visual-image-pin.test.ts` fails when the two copies differ or when the tag
does not match the installed `@playwright/test`.

```bash
pnpm build                      # the suite reads dist/components.css
pnpm quality:visual:docker      # run the suite in the pinned image (needs Docker)
pnpm quality:visual:update      # rewrite only the baselines that changed
```

A bare `pnpm quality:visual` on a desktop resolves `system-ui` to the host's fonts.
The text surfaces then fail on font rendering, which says nothing about the
components. Never commit baselines written that way. On 2026-12-11 the baselines
turned out to have been written on a desktop (Noto Sans) while CI rendered other
fonts, and 80 of the 100 theme-matrix snapshots failed in CI run 48846767016.

When `@playwright/test` moves to a new release, move the image tag and digest in
both places with it, then run `pnpm quality:visual:update` and review every
rewritten PNG.

Other defenses against visual regression are already wired:

- **WCAG contrast gate** (`scripts/lib/wcag-contrast.ts` →
  `validateThemeContrast`) accepts OKLCH and HSL split; runs on every
  `pnpm quality:gates` execution. Catches semantic-level regression in any
  of the 10 built-in themes × 2 modes.
- **Dogfood v4 zero-config** (`scripts/dogfood-v4-zero-config.ts`)
  asserts that `dist/tokens-v4.css` aliases `--color-primary` to
  `var(--primary)` (post-T2.5).
- **Dogfood precompiled-utilities** (`scripts/dogfood-precompiled-utilities.ts`)
  asserts that 15 base Tailwind utilities (`.bg-card`, `.text-foreground`,
  etc.) compile correctly under v4 with the OKLCH tokens.
