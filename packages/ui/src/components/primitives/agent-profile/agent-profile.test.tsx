import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { AgentProfile, type AgentProfileDescriptor } from "./agent-profile.js";

const agents: AgentProfileDescriptor[] = [
  { id: "coder", name: "Coder", initials: "CO", tone: "primary" },
  { id: "reviewer", name: "Reviewer", initials: "RV", tone: "info" },
];

describe("AgentProfile", () => {
  it("renders the active agent label", () => {
    render(<AgentProfile agents={agents} activeId="coder" />);
    expect(screen.getByRole("button", { name: /Coder/ })).toBeInTheDocument();
  });

  it("opens dropdown and calls onChange on selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<AgentProfile agents={agents} activeId="coder" onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /Coder/ }));
    await user.click(screen.getByRole("menuitem", { name: /Reviewer/ }));
    expect(onChange).toHaveBeenCalledWith("reviewer");
  });
});

describe("AgentProfile tones in the dark theme", () => {
  it("draws the accent avatar unlike the primary one, since the dark theme paints both lime", () => {
    // tokens.css gives --primary and --accent the same #c4e34f under .dark, so a fill alone
    // cannot tell the two tones apart there.
    const avatar = (tone: "primary" | "accent"): string[] => {
      const { container, unmount } = render(
        <AgentProfile agents={[{ id: "a", name: "Agent", initials: "AG", tone }]} activeId="a" />,
      );
      const classes = [...(container.querySelector("[aria-hidden='true']")?.classList ?? [])];
      unmount();
      return classes;
    };
    const primary = avatar("primary");
    const accent = avatar("accent");
    expect(primary).toContain("bg-primary");
    expect(accent).not.toContain("bg-accent");
    expect(accent).toContain("ring-accent");
    expect(accent).toContain("text-foreground");
  });

  it("draws a bot's face in place of its initials", () => {
    const { container } = render(
      <AgentProfile
        agents={[{ id: "scout", name: "Scout", face: { shape: "round", color: "blue" } }]}
        activeId="scout"
      />,
    );
    expect(container).not.toHaveTextContent("SC");
    expect(container.querySelector('svg[viewBox="-4 -8 72 72"]')).toBeInTheDocument();
  });
});

describe("AgentProfile menu", () => {
  it("says which agent is the current one", async () => {
    const user = userEvent.setup();
    render(<AgentProfile agents={agents} activeId="coder" />);
    await user.click(screen.getByRole("button", { name: /Coder/ }));
    expect(screen.getByRole("menuitem", { name: /Coder/ })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("menuitem", { name: /Reviewer/ })).not.toHaveAttribute("aria-current");
  });

  it("renders nothing when there are no agents", () => {
    const { container } = render(<AgentProfile agents={[]} activeId="coder" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("speaks Swedish", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider locale="sv">
        <AgentProfile agents={agents} activeId="coder" />
      </I18nProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Coder/ }));
    expect(screen.getByText("Byt agent")).toBeInTheDocument();
  });
});
