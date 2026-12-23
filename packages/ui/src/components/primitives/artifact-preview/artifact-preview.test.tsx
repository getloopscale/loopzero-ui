import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { ArtifactPreview } from "./artifact-preview.js";

describe("ArtifactPreview", () => {
  it("renders the title, source, and children", () => {
    render(
      <ArtifactPreview title="Expense report" source="Google Drive">
        <div data-testid="preview">spreadsheet</div>
      </ArtifactPreview>,
    );
    expect(screen.getByText("Expense report")).toBeInTheDocument();
    expect(screen.getByText("Google Drive")).toBeInTheDocument();
    expect(screen.getByTestId("preview")).toBeInTheDocument();
  });

  it("calls toolbar handlers when default toolbar buttons are clicked", async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onClose = vi.fn();
    render(
      <ArtifactPreview title="t" onRefresh={onRefresh} onClose={onClose}>
        x
      </ArtifactPreview>,
    );
    await user.click(screen.getByRole("button", { name: /refresh/i }));
    await user.click(screen.getByRole("button", { name: /close/i }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ArtifactPreview: states and access", () => {
  it("keeps the content in a named region the keyboard can scroll", () => {
    render(<ArtifactPreview title="Expense report">rows</ArtifactPreview>);
    expect(screen.getByRole("region", { name: "Expense report" })).toHaveAttribute("tabindex", "0");
  });

  it("says why a refresh failed", async () => {
    const user = userEvent.setup();
    render(
      <ArtifactPreview title="t" onRefresh={() => Promise.reject(new Error("offline"))}>
        x
      </ArtifactPreview>,
    );
    await user.click(screen.getByRole("button", { name: "Refresh" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not refresh: offline");
  });

  it("marks the refresh button busy while it runs", async () => {
    const user = userEvent.setup();
    let finish = () => {};
    const onRefresh = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(
      <ArtifactPreview title="t" onRefresh={onRefresh}>
        x
      </ArtifactPreview>,
    );
    const button = screen.getByRole("button", { name: "Refresh" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onRefresh).toHaveBeenCalledTimes(1);
    finish();
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
  });

  it("says when there is nothing to preview", () => {
    render(<ArtifactPreview title="t" />);
    expect(screen.getByText("Nothing to preview.")).toBeInTheDocument();
  });

  it("names its buttons in Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <ArtifactPreview title="t" onMaximize={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Maximera" })).toBeInTheDocument();
  });
});
