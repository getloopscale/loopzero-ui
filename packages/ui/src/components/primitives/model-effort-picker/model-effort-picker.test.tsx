import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { ModelEffortPicker } from "./model-effort-picker.js";

const models = [
  { id: "claude-fable-5", name: "Fable 5", blurb: "Deepest reasoning" },
  { id: "claude-opus-4-8", name: "Opus 4.8", blurb: "Strong all-round" },
];

function setup(overrides = {}) {
  const onModelChange = vi.fn();
  const onEffortChange = vi.fn();
  render(
    <ModelEffortPicker
      models={models}
      model="claude-fable-5"
      onModelChange={onModelChange}
      effort="Medium"
      onEffortChange={onEffortChange}
      {...overrides}
    />,
  );
  return { onModelChange, onEffortChange };
}

describe("ModelEffortPicker", () => {
  it("shows the active model name and effort in the trigger", () => {
    setup();
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveTextContent("Fable 5");
    expect(trigger).toHaveTextContent("Medium");
  });

  it("emits onModelChange when a model is picked", async () => {
    const user = userEvent.setup();
    const { onModelChange } = setup();
    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("menuitemradio", { name: /Opus 4.8/ }));
    expect(onModelChange).toHaveBeenCalledWith("claude-opus-4-8");
  });

  it("emits onEffortChange when an effort is picked", async () => {
    const user = userEvent.setup();
    const { onEffortChange } = setup();
    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("menuitemradio", { name: "High" }));
    expect(onEffortChange).toHaveBeenCalledWith("High");
  });

  it("exposes a data-slot", () => {
    const { container } = render(
      <ModelEffortPicker
        models={models}
        model="claude-fable-5"
        onModelChange={() => {}}
        effort="Low"
        onEffortChange={() => {}}
      />,
    );
    expect(container.querySelector('[data-slot="model-effort-picker"]')).not.toBeNull();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <ModelEffortPicker
        models={models}
        model="claude-fable-5"
        onModelChange={() => {}}
        effort="Low"
        onEffortChange={() => {}}
      />,
    );
  });
});

describe("ModelEffortPicker in use", () => {
  it("says that there are no models", async () => {
    const user = userEvent.setup();
    setup({ models: [], model: "" });
    await user.click(screen.getByRole("button", { name: /No model/ }));
    expect(screen.getByText("No models to choose from")).toBeInTheDocument();
  });

  it("names both groups of the menu", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button"));
    expect(screen.getByRole("group", { name: "Model" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Reasoning effort" })).toBeInTheDocument();
  });

  it("shows the efforts of the caller as they came", async () => {
    const user = userEvent.setup();
    setup({ effortOptions: ["Low", "Turbo"], effort: "Turbo" });
    await user.click(screen.getByRole("button", { name: /Turbo effort/ }));
    expect(screen.getByRole("menuitemradio", { name: "Turbo" })).toBeChecked();
  });

  it("speaks Swedish inside a Swedish provider", async () => {
    const user = userEvent.setup();
    const onEffortChange = vi.fn();
    render(
      <I18nProvider locale="sv">
        <ModelEffortPicker
          models={models}
          model="claude-fable-5"
          onModelChange={() => {}}
          effort="Low"
          onEffortChange={onEffortChange}
        />
      </I18nProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Fable 5, resonemangsnivå Låg/ }));
    await user.click(screen.getByRole("menuitemradio", { name: "Hög" }));
    // The value stays the one the app knows.
    expect(onEffortChange).toHaveBeenCalledWith("High");
  });
});
