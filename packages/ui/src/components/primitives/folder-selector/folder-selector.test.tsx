import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { FolderSelector } from "./folder-selector.js";

describe("FolderSelector", () => {
  it("renders the active path", () => {
    render(<FolderSelector path="/home/me/project" />);
    expect(screen.getByText("/home/me/project")).toBeInTheDocument();
  });

  it("forwards click events", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<FolderSelector path="/x" onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("applies compact sizing when prop set", () => {
    render(<FolderSelector path="/x" compact />);
    expect(screen.getByRole("button").className).toContain("h-8");
  });
});

describe("FolderSelector in use", () => {
  it("asks for a folder when there is no path", () => {
    render(<FolderSelector path="" />);
    expect(screen.getByRole("button", { name: "Select a folder" })).toBeInTheDocument();
  });

  it("keeps the whole path reachable when it is cut", () => {
    render(<FolderSelector path="/home/me/project" />);
    expect(screen.getByTitle("/home/me/project")).toBeInTheDocument();
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <FolderSelector path="" />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Välj en mapp" })).toBeInTheDocument();
  });
});
