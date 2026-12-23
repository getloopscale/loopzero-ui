import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { type ModelOption, ModelSelector } from "./model-selector.js";

const options: ModelOption[] = [
  { id: "opus", label: "Opus 4.7", vendor: "Anthropic" },
  { id: "sonnet", label: "Sonnet 4.6", vendor: "Anthropic" },
];

describe("ModelSelector", () => {
  it("renders the current selection label", () => {
    render(<ModelSelector value="opus" options={options} />);
    expect(screen.getByRole("button", { name: /Opus 4\.7/ })).toBeInTheDocument();
  });

  it("opens dropdown and fires onChange when an option is selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ModelSelector value="opus" options={options} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /Opus 4\.7/ }));
    await user.click(await screen.findByText("Sonnet 4.6"));
    expect(onChange).toHaveBeenCalledWith("sonnet");
  });

  it("picks a model from the quiet variant too", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ModelSelector variant="quiet" value="opus" options={options} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "Opus 4.7" });
    expect(trigger).toHaveAttribute("data-variant", "quiet");
    await user.click(trigger);
    await user.click(await screen.findByText("Sonnet 4.6"));
    expect(onChange).toHaveBeenCalledWith("sonnet");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<ModelSelector value="opus" options={options} />);
  });
});

describe("ModelSelector in use", () => {
  it("tells which model is in use inside the menu", async () => {
    const user = userEvent.setup();
    render(<ModelSelector value="sonnet" options={options} />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByRole("menuitemradio", { name: /Sonnet/ })).toBeChecked();
  });

  it("says that there are no models to choose from", async () => {
    const user = userEvent.setup();
    render(<ModelSelector value="" options={[]} />);
    await user.click(screen.getByRole("button", { name: "Select model" }));
    expect(screen.getByText("No models to choose from")).toBeInTheDocument();
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <ModelSelector value="" options={[]} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Välj modell" })).toBeInTheDocument();
  });
});
