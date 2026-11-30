---
"loopzero-ui": minor
---

The default theme is now `loopscale`, the LoopScale brand.

### Changed

- Every component renders in the brand palette with no configuration: paper `#F4F3EF` and ink `#16191A` in light, ink `#111415` and bone `#E7E6E0` in dark, and lime `#C4E34F` as the one brand color. `tokens.css` carries these values, and `loopscale` (exported from the package root, first in `builtinThemes`) carries the same ones for `data-theme="loopscale"`.
- `ThemeProvider` and `ThemeScript` default to `defaultTheme="loopscale"`. If you pass `defaultTheme="violet-forge"` or store that name, change it to `loopscale`.
- `primary` is the brand color where it has to work as text: lime in dark, olive `#556B00` in light. `accent` is lime as a fill with ink text on top. Badges that used `accent` as a text color are now solid lime chips.
- Fonts are Hanken Grotesk (text and headings) and JetBrains Mono (code and labels), self-hosted as variable woff2 files with their OFL license texts. `fonts-cdn.css` loads the same two families from Google Fonts. The bundled alternative themes that used the previous fonts use these too.
- The brand is flat: `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-glow` and `--shadow-glow-strong` are `none` by default (a theme can still set them). Radii follow the brand: `--radius-md` is 7px, `--radius-xl`, `--radius-2xl` and `--radius` are 10px, and `--radius-full` is 999px. Heading tracking is lighter, tuned for Hanken Grotesk.
- The native scrollbar is neutral instead of tinted with the brand color.
- The slide theme is `loopscale` (`loopzero-ui/slide/themes/loopscale.css`), and its accent follows `--primary`.
- `.bg-dotted-violet` and `.bg-dotted-violet-strong` are renamed `.bg-dotted-brand` and `.bg-dotted-brand-strong`.
- `styles-v3-legacy.css` no longer wraps the tokens in `hsl()`. The tokens are complete colors, so those declarations were invalid and the body background, text color, focus ring and selection never applied.

### Removed

- The `violet-forge` theme (`violetForge`) and the `falcon-red` theme (`falconRed`), with their slide theme `slide/themes/violet-forge.css` and the previous font files. `builtinThemes` now has ten entries.
