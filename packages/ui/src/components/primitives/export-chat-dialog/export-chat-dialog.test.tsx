import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { ExportChatDialog } from "./export-chat-dialog.js";

describe("ExportChatDialog", () => {
  it("renders nothing when closed", () => {
    const { container } = render(
      <ExportChatDialog open={false} onOpenChange={() => {}} onExport={() => {}} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders all default formats when open", () => {
    render(<ExportChatDialog open onOpenChange={() => {}} onExport={() => {}} />);
    expect(screen.getByTestId("export-format-markdown")).toBeInTheDocument();
    expect(screen.getByTestId("export-format-json")).toBeInTheDocument();
    expect(screen.getByTestId("export-format-jsonl")).toBeInTheDocument();
    expect(screen.getByTestId("export-format-sharegpt")).toBeInTheDocument();
  });

  it("selects format and fires onExport with chosen format", async () => {
    const onExport = vi.fn();
    const onOpenChange = vi.fn();
    render(<ExportChatDialog open onOpenChange={onOpenChange} onExport={onExport} />);
    fireEvent.click(screen.getByTestId("export-format-json"));
    fireEvent.click(screen.getByTestId("export-chat-submit"));
    await act(async () => {
      await Promise.resolve();
    });
    expect(onExport).toHaveBeenCalledWith("json");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("disables buttons during async export", async () => {
    let resolve: () => void = () => {};
    const pending = new Promise<void>((r) => {
      resolve = r;
    });
    render(<ExportChatDialog open onOpenChange={() => {}} onExport={() => pending} />);
    fireEvent.click(screen.getByTestId("export-chat-submit"));
    expect(screen.getByTestId("export-chat-submit")).toBeDisabled();
    expect(screen.getByTestId("export-chat-cancel")).toBeDisabled();
    await act(async () => {
      resolve();
      await pending;
    });
  });

  it("cancel button closes the dialog without exporting", () => {
    const onExport = vi.fn();
    const onOpenChange = vi.fn();
    render(<ExportChatDialog open onOpenChange={onOpenChange} onExport={onExport} />);
    fireEvent.click(screen.getByTestId("export-chat-cancel"));
    expect(onExport).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("ExportChatDialog when the offered formats change", () => {
  it("selects and submits the only format offered when it opens with a narrower list", async () => {
    const onExport = vi.fn();
    const { rerender } = render(
      <ExportChatDialog open={false} onOpenChange={() => {}} onExport={onExport} />,
    );
    rerender(
      <ExportChatDialog
        open
        availableFormats={["json"]}
        onOpenChange={() => {}}
        onExport={onExport}
      />,
    );
    expect(screen.getByTestId("export-format-json")).toBeChecked();
    fireEvent.click(screen.getByTestId("export-chat-submit"));
    await waitFor(() => expect(onExport).toHaveBeenCalledWith("json"));
    expect(onExport).not.toHaveBeenCalledWith("markdown");
  });
});

describe("ExportChatDialog as a modal", () => {
  it("takes focus when it opens and closes with Escape", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<ExportChatDialog open onOpenChange={onOpenChange} onExport={() => {}} />);
    expect(screen.getByRole("dialog", { name: "Export chat" })).toContainElement(
      document.activeElement as HTMLElement,
    );
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("keeps Tab inside", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ExportChatDialog open onOpenChange={() => {}} onExport={() => {}} />
        <button type="button">behind</button>
      </>,
    );
    for (let i = 0; i < 6; i++) {
      await user.tab();
      expect(screen.getByText("behind")).not.toHaveFocus();
    }
  });

  it("stays open with the choice and says why the export failed", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <ExportChatDialog
        open
        onOpenChange={onOpenChange}
        onExport={() => Promise.reject(new Error("disk full"))}
      />,
    );
    await user.click(screen.getByTestId("export-format-json"));
    await user.click(screen.getByTestId("export-chat-submit"));
    expect(await screen.findByRole("alert")).toHaveTextContent("disk full");
    expect(screen.getByTestId("export-format-json")).toBeChecked();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("says there is nothing to export to when no format is offered", () => {
    render(
      <ExportChatDialog open availableFormats={[]} onOpenChange={() => {}} onExport={() => {}} />,
    );
    expect(screen.getByText("No export format is available.")).toBeInTheDocument();
    expect(screen.getByTestId("export-chat-submit")).toBeDisabled();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <ExportChatDialog open onOpenChange={() => {}} onExport={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("dialog", { name: "Exportera chatten" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Avbryt" })).toBeInTheDocument();
  });
});
