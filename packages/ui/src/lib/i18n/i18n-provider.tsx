import { createElement, type ReactNode, useCallback, useMemo, useState } from "react";
import {
  type Catalogues,
  en,
  formatDate,
  formatNumber,
  getI18nContext,
  type I18n,
  type Messages,
  type TranslateParams,
  translate,
} from "./i18n.js";
import { svMessages } from "./messages/sv/index.js";

/** The components' own words in Swedish. */
export const sv: Messages = svMessages;

/**
 * The catalogues `I18nProvider` starts from. They live beside it, and not beside `useI18n`, so an
 * app that renders a component without the provider does not download the Swedish words.
 */
export const defaultCatalogues: Catalogues = { en, sv };

export interface I18nProviderProps {
  /** Locale of the components' own words. A new value replaces what `setLocale` chose. Default "en". */
  locale?: string;
  /** Extra or overriding catalogues, merged over the built-in en/sv. */
  catalogues?: Catalogues;
  children?: ReactNode;
}

export function I18nProvider({ locale: initial = "en", catalogues, children }: I18nProviderProps) {
  const [locale, setLocale] = useState(initial);
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setLocale(initial);
  }
  const merged = useMemo<Catalogues>(() => {
    const out: Record<string, Messages> = { ...defaultCatalogues };
    for (const [loc, msgs] of Object.entries(catalogues ?? {})) {
      out[loc] = { ...out[loc], ...msgs };
    }
    return out;
  }, [catalogues]);
  const t = useCallback(
    (key: string, params?: TranslateParams) => translate(merged, locale, key, params),
    [merged, locale],
  );
  const value = useMemo<I18n>(
    () => ({
      locale,
      setLocale,
      t,
      formatNumber: (v, o) => formatNumber(locale, v, o),
      formatDate: (v, o) => formatDate(locale, v, o),
    }),
    [locale, t],
  );
  return createElement(getI18nContext().Provider, { value }, children);
}
