"use client";

import { type MessageKey, useI18n } from "./i18n.js";

/** A number to write the way the locale does, with what stands right after it. */
export interface NumberParam extends Intl.NumberFormatOptions {
  value: number;
  suffix?: string;
}

export interface LabelTextProps {
  id: MessageKey;
  params?: Record<string, string | number | NumberParam>;
}

/**
 * A built-in word as an element. The compound components (`Dialog`, `Sheet`, `Sidebar`, `TopNav`,
 * `DropdownMenu`) and the cards that take an icon component use it, so they call no hook
 * themselves and a server component can still write `Dialog.Content` or pass the icon.
 */
export function LabelText({ id, params = {} }: LabelTextProps) {
  const { t, formatNumber } = useI18n();
  const words: Record<string, string | number> = {};
  for (const [name, param] of Object.entries(params)) {
    if (typeof param === "object") {
      const { value, suffix = "", ...options } = param;
      words[name] = formatNumber(value, options) + suffix;
    } else words[name] = param;
  }
  return <>{t(id, words)}</>;
}

/** A number written the way the locale does. */
export function NumberText({ value, suffix = "", ...options }: NumberParam) {
  return <>{useI18n().formatNumber(value, options) + suffix}</>;
}
