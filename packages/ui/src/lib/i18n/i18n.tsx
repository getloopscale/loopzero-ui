import {
  type Context,
  createContext,
  createElement,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { enMessages } from "./messages/en/index.js";
import { svMessages } from "./messages/sv/index.js";

/** A flat catalogue: message key -> template. `{name}` placeholders are interpolated. */
export type Messages = Readonly<Record<string, string>>;
export type Catalogues = Readonly<Record<string, Messages>>;
export type TranslateParams = Readonly<Record<string, string | number>>;

/** The components' own words in English. A key ending in `.one` or `.other` is a plural form. */
export const en: Messages = enMessages;

/** The components' own words in Swedish. */
export const sv: Messages = svMessages;

type PluralBase<K> = K extends `${infer Base}.${"one" | "other"}` ? Base : K;
/** A key of the built-in catalogue. A plural is asked for by its base name, with a `count`. */
export type MessageKey = PluralBase<keyof typeof enMessages>;

export const defaultCatalogues: Catalogues = { en, sv };

function lookUp(messages: Messages | undefined, locale: string, key: string, count: unknown) {
  if (!messages) return undefined;
  if (typeof count !== "number") return messages[key];
  const form = new Intl.PluralRules(locale).select(count);
  return messages[`${key}.${form}`] ?? messages[`${key}.other`] ?? messages[key];
}

/**
 * Look a key up in `locale`, then its base language, then `fallback`; the key itself is the last
 * resort. With a numeric `count` in `params`, the plural form of the language is tried first:
 * `files.one`, `files.few`, `files.other`.
 */
export function translate(
  catalogues: Catalogues,
  locale: string,
  key: string,
  params?: TranslateParams,
  fallback = "en",
): string {
  const base = locale.split("-")[0] ?? locale;
  const count = params?.count;
  const template =
    lookUp(catalogues[locale], locale, key, count) ??
    lookUp(catalogues[base], base, key, count) ??
    lookUp(catalogues[fallback], fallback, key, count) ??
    key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (m, name: string) =>
    name in params ? String(params[name]) : m,
  );
}

export function formatNumber(locale: string, value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatDate(
  locale: string,
  value: Date | number,
  options?: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat(locale, options).format(value);
}

export interface I18n {
  locale: string;
  setLocale: (locale: string) => void;
  t: (key: string, params?: TranslateParams) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatDate: (value: Date | number, options?: Intl.DateTimeFormatOptions) => string;
}

// Created on first use, not when the module loads: the package root inlines this file,
// and React's server build has no createContext, so a module-level call would break
// every server component that imports anything from `loopzero-ui`.
let i18nContext: Context<I18n | null> | undefined;
function getI18nContext(): Context<I18n | null> {
  i18nContext ??= createContext<I18n | null>(null);
  return i18nContext;
}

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

const english: Catalogues = { en: enMessages };
const withoutProvider: I18n = {
  locale: "en",
  setLocale: () => {},
  t: (key, params) => translate(english, "en", key, params),
  formatNumber: (value, options) => formatNumber("en", value, options),
  formatDate: (value, options) => formatDate("en", value, options),
};

/** Without a provider, returns an English-only instance whose setLocale is a no-op. */
export function useI18n(): I18n {
  return useContext(getI18nContext()) ?? withoutProvider;
}
