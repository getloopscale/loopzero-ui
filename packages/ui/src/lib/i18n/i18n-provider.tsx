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
import { ptMessages } from "./messages/pt/index.js";
import { svMessages } from "./messages/sv/index.js";

/** The components' own words in Brazilian Portuguese, used for `pt-BR` and any other `pt`. */
export const pt: Messages = ptMessages;

/** The components' own words in Swedish. */
export const sv: Messages = svMessages;

/**
 * The catalogues `I18nProvider` starts from. They live beside it, and not beside `useI18n`, so an
 * app that renders a component without the provider does not download the other languages.
 */
export const defaultCatalogues: Catalogues = { en, pt, sv };

export interface I18nProviderProps {
  /** Locale of the components' own words. A new value replaces what `setLocale` chose. Default "en". */
  locale?: string;
  /** Extra or overriding catalogues, merged over the built-in en/pt/sv. */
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
