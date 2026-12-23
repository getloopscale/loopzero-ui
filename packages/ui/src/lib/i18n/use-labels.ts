import { type MessageKey, type TranslateParams, useI18n } from "./i18n.js";

/**
 * The words a component brings with it, in the locale of the nearest `I18nProvider` and in English
 * without one. Keys are checked against the built-in catalogue, so a misspelt one does not compile.
 */
export function useLabels(): (key: MessageKey, params?: TranslateParams) => string {
  return useI18n().t;
}
