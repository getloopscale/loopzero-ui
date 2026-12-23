import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { ProjectSwitcher } from "./project-switcher.js";

describe("ProjectSwitcher", () => {
  it("renders workspace name and branch", () => {
    render(<ProjectSwitcher workspace="acme-web" branch="main" />);
    expect(screen.getByText("acme-web")).toBeInTheDocument();
    expect(screen.getByText("main")).toBeInTheDocument();
  });

  it("infers brand from first character of workspace string", () => {
    render(<ProjectSwitcher workspace="acme-web" />);
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("uses provided brand override", () => {
    render(<ProjectSwitcher workspace="acme-web" brand="θ" />);
    expect(screen.getByText("θ")).toBeInTheDocument();
  });

  it("exposes accessible status label", () => {
    render(<ProjectSwitcher workspace="acme-web" status="running" />);
    expect(screen.getByLabelText("Agent running")).toBeInTheDocument();
  });

  it("renders as a button when onClick is provided", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ProjectSwitcher workspace="acme-web" onClick={onClick} />);
    const btn = screen.getByRole("button", { name: /acme-web/ });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders as a static element when not clickable", () => {
    render(<ProjectSwitcher workspace="acme-web" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("respects disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ProjectSwitcher workspace="acme-web" onClick={onClick} disabled />);
    await user.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("ProjectSwitcher in use", () => {
  it("passes attributes on when it is not clickable", () => {
    render(<ProjectSwitcher workspace="acme-web" data-testid="switcher" id="project" />);
    expect(screen.getByTestId("switcher")).toHaveAttribute("id", "project");
  });

  it("keeps a long workspace and branch reachable", () => {
    render(<ProjectSwitcher workspace="acme-web" branch="feature/long" />);
    expect(screen.getByTitle("acme-web")).toBeInTheDocument();
    expect(screen.getByTitle("feature/long")).toBeInTheDocument();
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <ProjectSwitcher workspace="acme-web" status="running" />
      </I18nProvider>,
    );
    expect(screen.getByRole("img", { name: "Agenten arbetar" })).toBeInTheDocument();
  });
});
