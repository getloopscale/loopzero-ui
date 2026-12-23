import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { ModelCard, type ModelInfo, modelCapabilityPresets } from "./model-card.js";

const model: ModelInfo = {
  id: "opus-4.7",
  name: "Opus 4.7",
  vendor: "Anthropic",
  contextWindow: 1_000_000,
  maxOutput: 32_000,
  pricePerMInput: 15,
  pricePerMOutput: 75,
  cutoff: "Jan 2026",
  description: "Most capable Claude model.",
};

describe("ModelCard", () => {
  it("renders the model name, vendor, and metadata", () => {
    render(<ModelCard model={model} />);
    expect(screen.getByText("Opus 4.7")).toBeInTheDocument();
    expect(screen.getByText("Anthropic")).toBeInTheDocument();
    expect(screen.getByText(/Jan 2026/)).toBeInTheDocument();
  });

  it("renders the formatted context window", () => {
    render(<ModelCard model={model} />);
    expect(screen.getByText(/1M/)).toBeInTheDocument();
  });

  it("fires onSelect when the card is clicked", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<ModelCard model={model} onSelect={onSelect} />);
    await user.click(screen.getByText("Opus 4.7"));
    expect(onSelect).toHaveBeenCalledWith("opus-4.7");
  });
});

describe("ModelCard details", () => {
  it("does not round a window of 1.5M tokens up to 2M", () => {
    render(<ModelCard model={{ ...model, contextWindow: 1_500_000 }} />);
    expect(screen.getByText("1.5M tok")).toBeInTheDocument();
  });

  it("names its button after the model, not after the whole card", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<ModelCard model={model} selected onSelect={onSelect} />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Opus 4.7", pressed: true })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("opus-4.7");
  });

  it("says in words that a capability is missing", () => {
    const vision = { ...modelCapabilityPresets.vision, enabled: false };
    render(<ModelCard model={{ ...model, capabilities: [vision] }} />);
    expect(screen.getByText("(not supported)")).toBeInTheDocument();
  });

  it("speaks Swedish, presets and numbers included", () => {
    const vision = { ...modelCapabilityPresets.vision, enabled: true };
    render(
      <I18nProvider locale="sv">
        <ModelCard model={{ ...model, contextWindow: 1_500_000, capabilities: [vision] }} />
      </I18nProvider>,
    );
    expect(screen.getByText("Kontext")).toBeInTheDocument();
    expect(screen.getByText("Bildförståelse")).toBeInTheDocument();
    expect(screen.getByText("1,5M tok")).toBeInTheDocument();
  });
});
