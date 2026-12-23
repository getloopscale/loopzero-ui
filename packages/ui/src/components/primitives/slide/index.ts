/**
 * Public surface of `loopzero-ui/slide`. Subpath-isolated engine: this bundle
 * is emitted separately from the barrel (see `tsup.config.ts`) and depends on
 * the markdown stack via optional peer-deps.
 */

export {
  type ExtractFrontmatterResult,
  extractFrontmatter,
  MAX_RAW_FRONTMATTER,
} from "./frontmatter.js";
export { slideFrontmatterJsonSchema } from "./json-schema.js";
export { slideMarkdownComponents } from "./markdown-components.js";
export {
  hastToReact,
  mdastToHast,
  type ParsedSlide,
  type ParseSlideOptions,
  parseBody,
  parseSlide,
  sanitizeHast,
} from "./parse.js";
export {
  composePlugins,
  type MergedSanitizeExtensions,
  type PluginComposer,
  type SlidePlugin,
  type SlideSanitizeExtension,
} from "./plugin.js";
export { collectTagCounts, getSlideSanitizeSchema } from "./sanitize.js";
export {
  type SlideFrontmatter,
  type SlideInput,
  slideFrontmatter,
  slideInput,
  slideTheme,
} from "./schema.js";
export type {
  SlideAspectRatio,
  SlideProps,
  SlideTheme,
  SlideValidationError,
  SlideValidationErrorCode,
} from "./slide.js";
export { Slide } from "./slide.js";
export { isSlideTheme, slideThemes } from "./themes/index.js";
export { type UseSlideFitOptions, useSlideFit } from "./use-slide-fit.js";
export { type ValidationResult, validateSlide } from "./validate.js";
