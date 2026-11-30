export type {
  ColorScale,
  MotionScale,
  RadiusScale,
  ShadowScale,
  SpaceScale,
  Theme,
  ThemeFonts,
  ThemeMode,
} from "./types.js";
export { ThemeProvider, useTheme } from "./theme-provider.js";
export { ThemeScript } from "./theme-script.js";
export { ThemeSwitcher } from "./theme-switcher.js";
export { ThemeEditor, type ThemeEditorProps } from "./theme-editor.js";
export { deriveColorScale, toOklch, type DeriveOptions } from "./derive.js";
export { readStoredTheme, useStoredTheme, type StoredThemeApi } from "./use-stored-theme.js";
export {
  CONTRAST_PAIRS,
  WCAG_AA,
  auditColorScale,
  contrastLevel,
  contrastRatio,
  cssColorToHex,
  relativeLuminance,
  type ContrastFinding,
  type ContrastLevel,
} from "./contrast.js";
export { loopscale } from "./loopscale.js";
export { classicPaper } from "./classic-paper.js";
export { auroraTerminal } from "./aurora-terminal.js";
export { defineTheme, type DefineThemeInput } from "./define.js";
export { hex, hexToHsl, rgb, rgbToHslLegacy } from "./color.js";
export { useDensity, type Density, type DensityContextValue } from "./density.js";
// Seven new themes — RFC 0007, plan: seven-themes (2026-05-22).
// Trademark-safe slugs (D1.1) — `*-style` / `*-mono` / `*-glass` suffixes,
// description includes "Inspired by, not affiliated with [X]".
export { vercelMono } from "./vercel-mono.js";
export { githubDark } from "./github-dark.js";
export { dracula } from "./dracula.js";
export { oneDark } from "./one-dark.js";
export { anthropicStyle } from "./anthropic-style.js";
export { openaiStyle } from "./openai-style.js";
export { linearGlass } from "./linear-glass.js";

import { anthropicStyle } from "./anthropic-style.js";
import { auroraTerminal } from "./aurora-terminal.js";
import { classicPaper } from "./classic-paper.js";
import { dracula } from "./dracula.js";
import { githubDark } from "./github-dark.js";
import { linearGlass } from "./linear-glass.js";
import { loopscale } from "./loopscale.js";
import { oneDark } from "./one-dark.js";
import { openaiStyle } from "./openai-style.js";
import { vercelMono } from "./vercel-mono.js";

/**
 * All themes bundled with LoopZero UI. Pass to `<ThemeProvider themes={builtinThemes}>`
 * if you want all 10 available out of the box.
 *
 * EC-4 note: passing the full list triggers ~60 KB CSS injection in
 * `<style id="loopzero-ui-theme-vars">`. For apps focused on 1-2 themes, prefer
 * `themes={[loopscale, dracula]}` to keep the payload at ~12 KB.
 *
 * `loopscale` stays first, and therefore the default: it is the brand, and `tokens.css` paints
 * the same values before any theme is applied. Every other entry is an opt-in alternative.
 */
export const builtinThemes = [
  loopscale,
  classicPaper,
  auroraTerminal,
  vercelMono,
  githubDark,
  dracula,
  oneDark,
  anthropicStyle,
  openaiStyle,
  linearGlass,
];
