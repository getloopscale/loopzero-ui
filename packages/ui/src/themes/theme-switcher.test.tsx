import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { I18nProvider } from "../lib/i18n/i18n-provider.js";
import { dracula } from "./dracula.js";
import { loopscale } from "./loopscale.js";
import { ThemeProvider } from "./theme-provider.js";
import { ThemeSwitcher } from "./theme-switcher.js";

const switcher = (
  <ThemeProvider
    themes={[loopscale, dracula]}
    defaultTheme={loopscale.name}
    defaultMode="light"
    respectSystemMode={false}
    storageKey={null}
  >
    <ThemeSwitcher />
  </ThemeProvider>
);

it("tells assistive technology which theme is active, and switches", async () => {
  const user = userEvent.setup();
  render(switcher);
  await user.click(screen.getByRole("button", { name: `Theme: ${loopscale.label}` }));
  expect(screen.getByRole("menuitemradio", { checked: true })).toHaveTextContent(loopscale.label);
  await user.click(screen.getByRole("menuitemradio", { name: new RegExp(dracula.label) }));
  expect(screen.getByRole("button", { name: `Theme: ${dracula.label}` })).toBeInTheDocument();
});

it("speaks Swedish", () => {
  render(<I18nProvider locale="sv">{switcher}</I18nProvider>);
  expect(screen.getByRole("button", { name: "Byt till mörkt läge" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: `Tema: ${loopscale.label}` })).toBeInTheDocument();
});
