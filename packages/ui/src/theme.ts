/**
 * `loopzero-ui/theme`: the LoopScale brand and the provider that applies it, and nothing else.
 *
 * For an app that mounts its own toasts. `loopzero-ui/provider` imports the `Toaster` and the
 * components' words with it, and a bundler that groups packages by what the entry reaches keeps
 * those in the first load even when nothing calls them.
 */
export { type DefineThemeInput, defineTheme } from "./themes/define.js";
export { loopscale } from "./themes/loopscale.js";
export { ThemeProvider, useTheme } from "./themes/theme-provider.js";
export { ThemeScript } from "./themes/theme-script.js";
export type { Theme, ThemeFonts, ThemeMode } from "./themes/types.js";
