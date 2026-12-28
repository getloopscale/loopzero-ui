import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { en, formatNumber, translate, useI18n } from "./i18n.js";
import { I18nProvider, pt, sv } from "./i18n-provider.js";

function Page() {
  const { t, locale, setLocale } = useI18n();
  return (
    <div>
      <h1>{t("settings.label")}</h1>
      <span>{locale}</span>
      <button type="button" onClick={() => setLocale("sv")}>
        to-sv
      </button>
      <button type="button" onClick={() => setLocale("en")}>
        to-en
      </button>
    </div>
  );
}

describe("i18n", () => {
  it("switches the settings label between en and sv", () => {
    render(
      <I18nProvider>
        <Page />
      </I18nProvider>,
    );
    expect(screen.getByRole("heading").textContent).toBe("Settings");
    fireEvent.click(screen.getByText("to-sv"));
    expect(screen.getByRole("heading").textContent).toBe("Inställningar");
    fireEvent.click(screen.getByText("to-en"));
    expect(screen.getByRole("heading").textContent).toBe("Settings");
  });

  it("accepts custom catalogues, regional locales, params and fallback", () => {
    const c = { sv: { hi: "Hej {name}" }, en: { hi: "Hi {name}" } };
    expect(translate(c, "sv-SE", "hi", { name: "Ada" })).toBe("Hej Ada");
    expect(translate(c, "de", "hi", { name: "Ada" })).toBe("Hi Ada");
    expect(translate(c, "en", "missing")).toBe("missing");
  });

  it("formats numbers per locale", () => {
    expect(formatNumber("en", 1234.5)).toBe("1,234.5");
  });

  it("follows the locale prop when the app changes it", () => {
    const { rerender } = render(
      <I18nProvider locale="en">
        <Page />
      </I18nProvider>,
    );
    rerender(
      <I18nProvider locale="sv">
        <Page />
      </I18nProvider>,
    );
    expect(screen.getByRole("heading").textContent).toBe("Inställningar");
  });

  it("picks the plural form of the locale from `count`", () => {
    const c = {
      en: { "n.one": "{count} file", "n.other": "{count} files" },
      pl: { "n.one": "{count} plik", "n.few": "{count} pliki", "n.other": "{count} plików" },
    };
    expect(translate(c, "en", "n", { count: 1 })).toBe("1 file");
    expect(translate(c, "en", "n", { count: 3 })).toBe("3 files");
    expect(translate(c, "pl", "n", { count: 3 })).toBe("3 pliki");
    expect(translate(c, "pl", "n", { count: 5 })).toBe("5 plików");
    // No Swedish catalogue: English words follow English plural rules.
    expect(translate(c, "sv", "n", { count: 1 })).toBe("1 file");
  });

  it("has Brazilian Portuguese words for a regional locale", () => {
    render(
      <I18nProvider locale="pt-BR">
        <Page />
      </I18nProvider>,
    );
    expect(screen.getByRole("heading").textContent).toBe("Configurações");
  });

  it.each([
    ["Portuguese", pt],
    ["Swedish", sv],
  ])("translates every built-in key to %s, with the same placeholders", (_, words) => {
    const names = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    expect(Object.keys(words).sort()).toEqual(Object.keys(en).sort());
    for (const key of Object.keys(en))
      expect([key, names(words[key] ?? "")]).toEqual([key, names(en[key] ?? "")]);
  });
});
