import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";

import { ThinkingLevelSelector } from "./thinking-level-selector.js";

describe("ThinkingLevelSelector", () => {
  it("renders inherited option with inheritedValue label", () => {
    render(<ThinkingLevelSelector value="inherited" inheritedValue="medium" onChange={() => {}} />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByText("Inherited: medium")).toBeInTheDocument();
  });

  it("renders all override options", () => {
    render(<ThinkingLevelSelector value="inherited" inheritedValue="medium" onChange={() => {}} />);
    expect(screen.getByText("Off")).toBeInTheDocument();
    expect(screen.getByText("Override: minimal")).toBeInTheDocument();
    expect(screen.getByText("Override: low")).toBeInTheDocument();
    expect(screen.getByText("Override: medium")).toBeInTheDocument();
    expect(screen.getByText("Override: high")).toBeInTheDocument();
    expect(screen.getByText("Override: xhigh")).toBeInTheDocument();
  });

  it("fires onChange with the correct value when user selects an override", () => {
    const onChange = vi.fn();
    render(<ThinkingLevelSelector value="inherited" inheritedValue="medium" onChange={onChange} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "high" } });
    expect(onChange).toHaveBeenCalledWith("high");
  });

  it("falls back to bare 'Inherited' label when inheritedValue is omitted", () => {
    render(<ThinkingLevelSelector value="inherited" onChange={() => {}} />);
    expect(screen.getByText("Inherited")).toBeInTheDocument();
  });

  it("disables the select when disabled prop is set", () => {
    render(
      <ThinkingLevelSelector value="medium" inheritedValue="medium" onChange={() => {}} disabled />,
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
  });
});

describe("ThinkingLevelSelector in use", () => {
  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <ThinkingLevelSelector value="inherited" inheritedValue="low" onChange={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("combobox", { name: "Tankenivå" })).toHaveDisplayValue("Ärvd: låg");
  });
});

describe("ThinkingLevelSelector in a form", () => {
  it("takes the id and the name the field gives it", () => {
    render(
      <ThinkingLevelSelector id="level" aria-label="Effort" value="low" onChange={() => {}} />,
    );
    expect(screen.getByRole("combobox", { name: "Effort" })).toHaveAttribute("id", "level");
  });
});
