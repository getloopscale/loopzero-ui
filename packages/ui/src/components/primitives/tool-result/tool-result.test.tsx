import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { ToolResult } from "./tool-result.js";

describe("ToolResult", () => {
  it("renders text variant as a plain div", () => {
    const { container } = render(<ToolResult>plain body</ToolResult>);
    expect(screen.getByText("plain body")).toBeInTheDocument();
    expect(container.querySelector("pre")).toBeNull();
  });

  it("renders code variant inside a pre block", () => {
    const { container } = render(<ToolResult variant="code">npm test</ToolResult>);
    expect(container.querySelector("pre")?.textContent).toBe("npm test");
  });

  it("renders json variant inside a pre block in the color of the text", () => {
    const { container } = render(<ToolResult variant="json">{`{"k":1}`}</ToolResult>);
    const pre = container.querySelector("pre");
    expect(pre).not.toBeNull();
    expect(pre?.className).toMatch(/(^|\s)text-foreground(\s|$)/);
  });
});

describe("ToolResult: access", () => {
  it("scrolls code from the keyboard, in a named region", () => {
    render(<ToolResult variant="code">npm test</ToolResult>);
    expect(screen.getByRole("region", { name: "Tool result" })).toHaveAttribute("tabindex", "0");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <ToolResult variant="json">{"{}"}</ToolResult>
      </I18nProvider>,
    );
    expect(screen.getByRole("region", { name: "Verktygets resultat" })).toBeInTheDocument();
  });
});
