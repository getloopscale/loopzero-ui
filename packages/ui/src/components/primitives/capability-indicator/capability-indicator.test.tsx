import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { CapabilityIndicator, capabilityPresets } from "./capability-indicator.js";

describe("CapabilityIndicator", () => {
  it("renders the labels of each capability", () => {
    render(
      <CapabilityIndicator
        capabilities={[
          { ...capabilityPresets.read },
          { ...capabilityPresets.write },
          { ...capabilityPresets.bash, state: "blocked" },
        ]}
      />,
    );
    expect(screen.getByText("Read files")).toBeInTheDocument();
    expect(screen.getByText("Write files")).toBeInTheDocument();
    expect(screen.getByText("Run shell")).toBeInTheDocument();
  });

  it("uses the agent-capabilities aria-label on the list", () => {
    render(<CapabilityIndicator capabilities={[{ ...capabilityPresets.read }]} />);
    expect(screen.getByRole("list", { name: /Agent capabilities/i })).toBeInTheDocument();
  });

  it("renders capability presets with the expected ids and labels", () => {
    expect(capabilityPresets.deploy.id).toBe("deploy");
    expect(capabilityPresets.network.label).toBe("Network");
  });

  it("tells the state and the hint of a capability in words", () => {
    render(
      <CapabilityIndicator
        capabilities={[
          { ...capabilityPresets.bash, state: "blocked", hint: "Ask an admin" },
          { ...capabilityPresets.read },
        ]}
      />,
    );
    const [bash, read] = screen.getAllByRole("listitem");
    expect(bash).toHaveTextContent("Run shell (blocked)");
    expect(screen.getByRole("button")).toHaveAccessibleDescription("Ask an admin");
    expect(read).toHaveTextContent("Read files (allowed)");
  });

  it("says so when there are no capabilities", () => {
    render(<CapabilityIndicator capabilities={[]} />);
    expect(screen.getByRole("listitem")).toHaveTextContent("No capabilities.");
  });

  it("speaks Swedish for the presets and keeps a label the app wrote", () => {
    render(
      <I18nProvider locale="sv">
        <CapabilityIndicator
          capabilities={[{ ...capabilityPresets.read }, { id: "write", label: "Edit the wiki" }]}
        />
      </I18nProvider>,
    );
    expect(screen.getByText("Läsa filer")).toBeInTheDocument();
    expect(screen.getByText("Edit the wiki")).toBeInTheDocument();
  });

  it("shows the hint on a press, for touch and keyboard", () => {
    const hint = "Only inside the project folder";
    render(<CapabilityIndicator capabilities={[{ id: "write", label: "Write", hint }]} />);
    expect(screen.getByText(hint)).not.toBeVisible();
    const chip = screen.getByRole("button", { name: /Write/ });
    expect(chip).toHaveAccessibleDescription(hint);
    fireEvent.click(chip);
    expect(chip).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(hint)).toBeVisible();
  });
});
