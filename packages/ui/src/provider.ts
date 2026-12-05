/**
 * `loopzero-ui/provider`: the app-level provider and the theme API, without the rest of the
 * barrel.
 *
 * The provider wraps the whole app, so whatever its entry imports loads on every visit. The
 * root entry also carries the slide and whiteboard schemas, which build zod objects when their
 * module runs; an app that only needs the provider and its theme imports from here instead.
 */
export { LoopZeroUIProvider, type LoopZeroUIProviderProps } from "./loopzero-ui-provider.js";
export {
  ThemeProvider,
  ThemeScript,
  builtinThemes,
  defineTheme,
  loopscale,
  useTheme,
  type DefineThemeInput,
  type Theme,
  type ThemeFonts,
  type ThemeMode,
} from "./themes/index.js";
