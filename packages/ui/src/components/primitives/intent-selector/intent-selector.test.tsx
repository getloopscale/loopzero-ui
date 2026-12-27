import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileSearch, ListChecks, Pencil } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { IntentSelector } from "./intent-selector.js";

const OPTIONS = [
  { id: "edit", label: "Edit", description: "Make code changes", icon: Pencil },
  { id: "plan", label: "Plan", description: "Plan without executing", icon: ListChecks },
  { id: "review", label: "Review", description: "Analyze the code", icon: FileSearch },
];

describe("IntentSelector", () => {
  it("renders the current option label", () => {
    render(<IntentSelector value="plan" options={OPTIONS} />);
    expect(screen.getByRole("button", { name: /plan/i })).toBeInTheDocument();
  });

  it("opens the menu on click and shows all options", async () => {
    const user = userEvent.setup();
    render(<IntentSelector value="edit" options={OPTIONS} />);
    await user.click(screen.getByRole("button", { name: /edit/i }));
    expect(screen.getByText("Plan")).toBeInTheDocument();
    expect(screen.getByText("Review")).toBeInTheDocument();
    expect(screen.getByText("Plan without executing")).toBeInTheDocument();
  });

  it("calls onChange when an option is selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<IntentSelector value="edit" options={OPTIONS} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /edit/i }));
    await user.click(screen.getByRole("menuitemradio", { name: /review/i }));
    expect(onChange).toHaveBeenCalledWith("review");
  });

  it("falls back to the first option when value does not match", () => {
    render(<IntentSelector value="unknown" options={OPTIONS} />);
    expect(screen.getByRole("button", { name: /edit/i })).toBeInTheDocument();
  });

  // M3: tiles layout (build-intent grid).
  it("tiles layout renders a button per option (no dropdown)", () => {
    render(<IntentSelector layout="tiles" value="edit" options={OPTIONS} />);
    expect(screen.getByRole("button", { name: /Edit/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Plan/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Review/ })).toBeInTheDocument();
    // all three visible at once (grid), unlike the menu which needs opening
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("tiles layout emits onChange on tile click", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<IntentSelector layout="tiles" value="edit" options={OPTIONS} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /Plan/ }));
    expect(onChange).toHaveBeenCalledWith("plan");
  });

  it("menu layout is unchanged (regression)", () => {
    render(<IntentSelector value="edit" options={OPTIONS} />);
    // menu renders a single trigger button
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  // 1.2.0: per-tile icon-chip color override (build-intent tiles with distinct hues).
  it("tiles layout applies per-option tileClassName to the icon chip", () => {
    const withColor = [
      { id: "edit", label: "Edit", icon: Pencil, tileClassName: "bg-sky-500/15 text-sky-400" },
      { id: "plan", label: "Plan", icon: ListChecks },
    ];
    const { container } = render(
      <IntentSelector layout="tiles" value="edit" options={withColor} />,
    );
    // the overridden option's chip uses the custom classes
    const chip = container.querySelector(".bg-sky-500\\/15");
    expect(chip).not.toBeNull();
    expect(chip).toHaveClass("text-sky-400");
    // an option without an override keeps the neutral chip
    expect(container.querySelector(".bg-muted.text-muted-foreground")).not.toBeNull();
  });
});

describe("IntentSelector in use", () => {
  it("tells which intent is in use inside the menu", async () => {
    const user = userEvent.setup();
    render(<IntentSelector value="plan" options={OPTIONS} />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByRole("menuitemradio", { name: /Plan/ })).toBeChecked();
  });

  it("says that there is nothing to choose from", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<IntentSelector value="" options={[]} />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByText("No intents to choose from")).toBeInTheDocument();
    rerender(<IntentSelector layout="tiles" value="" options={[]} />);
    expect(screen.getByRole("group", { name: "Intent" })).toHaveTextContent(
      "No intents to choose from",
    );
  });

  it("disables every tile and names the group", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <IntentSelector
        layout="tiles"
        value="edit"
        options={OPTIONS}
        onChange={onChange}
        aria-label="What to build"
        disabled
      />,
    );
    expect(screen.getByRole("group", { name: "What to build" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Plan" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <IntentSelector value="" options={[]} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Välj avsikt" })).toBeInTheDocument();
  });
});
