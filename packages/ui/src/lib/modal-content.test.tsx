import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { describe, expect, it } from "vitest";
import { Dialog } from "../components/primitives/dialog/dialog.js";
import { ExportChatDialog } from "../components/primitives/export-chat-dialog/export-chat-dialog.js";
import { Sheet } from "../components/primitives/sheet/sheet.js";

interface Controlled {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const modals: Record<string, (props: Controlled) => ReactNode> = {
  Dialog: (props) => (
    <Dialog {...props}>
      <Dialog.Content aria-describedby={undefined}>
        <Dialog.Title>Rules</Dialog.Title>
      </Dialog.Content>
    </Dialog>
  ),
  Sheet: (props) => (
    <Sheet {...props}>
      <Sheet.Content aria-describedby={undefined}>
        <Sheet.Title>Rules</Sheet.Title>
      </Sheet.Content>
    </Sheet>
  ),
  ExportChatDialog: (props) => <ExportChatDialog {...props} onExport={() => {}} />,
};

function Page({ modal }: { modal: (props: Controlled) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Settings
      </button>
      {modal({ open, onOpenChange: setOpen })}
    </>
  );
}

describe("a modal opened by state, with no Trigger", () => {
  it.each(Object.entries(modals))("%s gives the focus back to what opened it", async (_, modal) => {
    const user = userEvent.setup();
    render(<Page modal={modal} />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.getByRole("button", { name: "Settings" })).toHaveFocus());
  });

  it("leaves the focus where the app puts it on close", async () => {
    const user = userEvent.setup();
    render(
      <>
        <input aria-label="Message" />
        <Page
          modal={(props) => (
            <Dialog {...props}>
              <Dialog.Content
                aria-describedby={undefined}
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  screen.getByLabelText("Message").focus();
                }}
              >
                <Dialog.Title>Rules</Dialog.Title>
              </Dialog.Content>
            </Dialog>
          )}
        />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Settings" }));
    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.getByLabelText("Message")).toHaveFocus());
  });
});
