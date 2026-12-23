import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../i18n/i18n-provider.js";
import { MermaidDiagram } from "./mermaid.js";

const draw = vi.fn<(id: string, source: string) => Promise<{ svg: string }>>();
vi.mock("mermaid", () => ({ default: { initialize: vi.fn(), render: draw } }));

describe("MermaidDiagram", () => {
  beforeEach(() => {
    draw.mockReset();
    draw.mockImplementation(async (_id, source) => {
      if (source === "broken") throw new Error("parse error");
      return { svg: "<svg><text>drawn</text></svg>" };
    });
  });

  it("puts the diagram in a named region the keyboard can scroll", async () => {
    render(<MermaidDiagram source="graph TD" />);
    expect(await screen.findByText("drawn")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Diagram" })).toHaveAttribute("tabindex", "0");
  });

  it("says that the diagram could not be drawn and shows its source", async () => {
    render(
      <I18nProvider locale="sv">
        <MermaidDiagram source="broken" />
      </I18nProvider>,
    );
    expect(await screen.findByText(/Diagrammet kunde inte ritas/)).toBeInTheDocument();
    expect(screen.getByText("broken")).toBeInTheDocument();
  });

  it("does not keep the old drawing when the new source is broken", async () => {
    const { rerender } = render(<MermaidDiagram source="graph TD" />);
    await screen.findByText("drawn");
    rerender(<MermaidDiagram source="broken" />);
    expect(await screen.findByText("broken")).toBeInTheDocument();
    expect(screen.queryByText("drawn")).not.toBeInTheDocument();
  });

  it("names a drawing that Mermaid marks as an image, and keeps a name the source gave", async () => {
    draw.mockResolvedValueOnce({ svg: '<svg role="img"><text>drawn</text></svg>' });
    const { unmount } = render(<MermaidDiagram source="graph TD" />);
    expect(await screen.findByRole("img", { name: "Diagram" })).toBeInTheDocument();
    unmount();

    draw.mockResolvedValueOnce({
      svg: '<svg role="img" aria-labelledby="own"><title id="own">Release flow</title></svg>',
    });
    render(<MermaidDiagram source="graph LR" />);
    expect(await screen.findByRole("img", { name: "Release flow" })).toBeInTheDocument();
  });
});
