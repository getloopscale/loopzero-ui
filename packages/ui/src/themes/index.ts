export { airbnbStyle } from "./airbnb-style.js";
export { anthropicStyle } from "./anthropic-style.js";
export { auroraTerminal } from "./aurora-terminal.js";
export { catppuccin } from "./catppuccin.js";
export { classicPaper } from "./classic-paper.js";
export { hex, hexToHsl, rgb, rgbToHslLegacy } from "./color.js";
export {
  auditColorScale,
  CONTRAST_PAIRS,
  type ContrastFinding,
  type ContrastLevel,
  contrastLevel,
  contrastRatio,
  cssColorToHex,
  relativeLuminance,
  WCAG_AA,
} from "./contrast.js";
export { cursorStyle } from "./cursor-style.js";
export { type DefineThemeInput, defineTheme } from "./define.js";
export { type Density, type DensityContextValue, useDensity } from "./density.js";
export { type DeriveOptions, deriveColorScale, toOklch } from "./derive.js";
export { dracula } from "./dracula.js";
export { githubDark } from "./github-dark.js";
export { grokStyle } from "./grok-style.js";
export { gruvbox } from "./gruvbox.js";
export { linearGlass } from "./linear-glass.js";
export { loopscale } from "./loopscale.js";
export { oneDark } from "./one-dark.js";
export { openaiStyle } from "./openai-style.js";
export { solarized } from "./solarized.js";
export { stripeStyle } from "./stripe-style.js";
export { supabaseStyle } from "./supabase-style.js";
export { ThemeEditor, type ThemeEditorProps } from "./theme-editor.js";
export { ThemeProvider, useTheme } from "./theme-provider.js";
export { ThemeScript } from "./theme-script.js";
export { ThemeSwitcher } from "./theme-switcher.js";
export { tokyoNight } from "./tokyo-night.js";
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
export { readStoredTheme, type StoredThemeApi, useStoredTheme } from "./use-stored-theme.js";
// Seven new themes — RFC 0007, plan: seven-themes (2026-05-22).
// Trademark-safe slugs (D1.1) — `*-style` / `*-mono` / `*-glass` suffixes,
// description includes "Inspired by, not affiliated with [X]".
export { vercelMono } from "./vercel-mono.js";

import { airbnbStyle } from "./airbnb-style.js";
import { anthropicStyle } from "./anthropic-style.js";
import { auroraTerminal } from "./aurora-terminal.js";
import { catppuccin } from "./catppuccin.js";
import { classicPaper } from "./classic-paper.js";
import { cursorStyle } from "./cursor-style.js";
import { dracula } from "./dracula.js";
import { githubDark } from "./github-dark.js";
import { grokStyle } from "./grok-style.js";
import { gruvbox } from "./gruvbox.js";
import { linearGlass } from "./linear-glass.js";
import { loopscale } from "./loopscale.js";
import { oneDark } from "./one-dark.js";
import { openaiStyle } from "./openai-style.js";
import { solarized } from "./solarized.js";
import { stripeStyle } from "./stripe-style.js";
import { supabaseStyle } from "./supabase-style.js";
import { tokyoNight } from "./tokyo-night.js";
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

/**
 * More themes, in a list of their own so that an app which passes `builtinThemes` keeps its size
 * and its menu. Add them with `themes={[...builtinThemes, ...extraThemes]}`, or import one by name.
 */
export const extraThemes = [
  catppuccin,
  solarized,
  gruvbox,
  tokyoNight,
  supabaseStyle,
  stripeStyle,
  cursorStyle,
  airbnbStyle,
  grokStyle,
];
