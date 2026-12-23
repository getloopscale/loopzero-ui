import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { Button } from "../button/button.js";
import { Dialog } from "./dialog.js";

function Example() {
  return (
    <Dialog>
      <Dialog.Trigger asChild>
        <Button>Open</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Delete project</Dialog.Title>
          <Dialog.Description>This action is irreversible.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>The project and all its deployments will be removed.</Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button variant="secondary">Cancel</Button>
          </Dialog.Close>
          <Button variant="destructive">Delete</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("is closed by default", () => {
    render(<Example />);
    expect(screen.queryByText("Delete project")).not.toBeInTheDocument();
  });

  it("opens on trigger click", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByText("Delete project")).toBeInTheDocument();
    expect(screen.getByText("This action is irreversible.")).toBeInTheDocument();
  });

  it("closes via Close button", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByText("Delete project")).not.toBeInTheDocument();
  });

  it("closes on Escape key press (T5.2 regression)", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByText("Delete project")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("Delete project")).not.toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<Example />);
  });

  // HIGH-009 / T6.2: compound displayName chain.

  it("names the corner close button with closeLabel, and with Close when none is given", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Dialog>
        <Dialog.Trigger asChild>
          <Button>Open</Button>
        </Dialog.Trigger>
        <Dialog.Content closeLabel="Fechar">
          <Dialog.Title>Projeto</Dialog.Title>
        </Dialog.Content>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("button", { name: "Fechar" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    unmount();

    render(
      <Dialog>
        <Dialog.Trigger asChild>
          <Button>Open</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>Project</Dialog.Title>
        </Dialog.Content>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("button", { name: "Close" })).toBeDefined();
  });
});

it("Dialog names its close button in Swedish", () => {
  render(
    <I18nProvider locale="sv">
      <Dialog open>
        <Dialog.Content aria-describedby={undefined}>
          <Dialog.Title>Memory</Dialog.Title>
        </Dialog.Content>
      </Dialog>
    </I18nProvider>,
  );
  expect(screen.getByRole("button", { name: "Stäng" })).toBeInTheDocument();
});
