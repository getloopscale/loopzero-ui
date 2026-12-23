import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { type TerminalLine, TerminalPanel } from "./terminal-panel.js";

const lines: TerminalLine[] = [
  { id: "1", kind: "command", content: "pnpm test" },
  { id: "2", kind: "stdout", content: "running 12 tests" },
  { id: "3", kind: "ok", content: "All passed" },
  { id: "4", kind: "stderr", content: "warning: deprecated api" },
];

describe("TerminalPanel", () => {
  it("renders the default title and all lines", () => {
    render(<TerminalPanel lines={lines} />);
    expect(screen.getByText(/Terminal/i)).toBeInTheDocument();
    expect(screen.getByText("pnpm test")).toBeInTheDocument();
    expect(screen.getByText("running 12 tests")).toBeInTheDocument();
    expect(screen.getByText("All passed")).toBeInTheDocument();
    expect(screen.getByText(/deprecated api/)).toBeInTheDocument();
  });

  it("renders custom prompt prefix on command lines", () => {
    render(<TerminalPanel lines={lines} promptPrefix=">" />);
    expect(screen.getByText(">", { exact: false })).toBeInTheDocument();
  });

  it("supports a custom title", () => {
    render(<TerminalPanel title="Build output" lines={[]} />);
    expect(screen.getByText("Build output")).toBeInTheDocument();
  });
});

describe("TerminalPanel: states and access", () => {
  it("names stderr lines, not only by color", () => {
    render(<TerminalPanel lines={lines} />);
    expect(screen.getByText("stderr:")).toBeInTheDocument();
  });

  it("says when there is no output, in the locale of the page", () => {
    const { rerender } = render(<TerminalPanel lines={[]} />);
    expect(screen.getByText("No output.")).toBeInTheDocument();
    rerender(
      <I18nProvider locale="sv">
        <TerminalPanel lines={[]} />
      </I18nProvider>,
    );
    expect(screen.getByText("Ingen utdata.")).toBeInTheDocument();
  });
});
