import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { PreviewPanel } from "./preview-panel.js";

describe("PreviewPanel", () => {
  it("renders the URL and content slot", () => {
    render(
      <PreviewPanel
        url="http://localhost:3000"
        content={<iframe title="preview" src="about:blank" />}
      />,
    );
    expect(screen.getByLabelText("Address")).toHaveValue("http://localhost:3000");
    expect(screen.getByTitle("preview")).toBeInTheDocument();
  });

  it("renders the logs slot when provided", () => {
    render(
      <PreviewPanel
        url="x"
        content={<div data-testid="content">x</div>}
        logsSlot={<div data-testid="logs">hmr logs…</div>}
      />,
    );
    expect(screen.getByTestId("logs")).toBeInTheDocument();
  });
});

describe("PreviewPanel: access", () => {
  it("scrolls the logs from the keyboard, in a named region", () => {
    render(<PreviewPanel url="x" content="page" logsSlot="hmr update" />);
    expect(screen.getByRole("region", { name: "Logs" })).toHaveAttribute("tabindex", "0");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <PreviewPanel url="x" content="page" logsSlot="hmr" />
      </I18nProvider>,
    );
    expect(screen.getByRole("region", { name: "Loggar" })).toBeInTheDocument();
  });
});
