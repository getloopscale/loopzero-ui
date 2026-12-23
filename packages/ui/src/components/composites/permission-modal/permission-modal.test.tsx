import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import type { PermissionRequest } from "../../../types/permission.js";
import { PermissionModal } from "./permission-modal.js";

const request: PermissionRequest = {
  path: "/work/secret.env",
  operations: ["read", "write"],
};

describe("PermissionModal", () => {
  it("renders default title with operations and path", () => {
    render(
      <PermissionModal
        open
        onOpenChange={() => undefined}
        request={request}
        onDecide={() => undefined}
      />,
    );
    expect(screen.getByText(/Allow LoopZero to/)).toBeInTheDocument();
    expect(screen.getAllByText(/\/work\/secret\.env/).length).toBeGreaterThanOrEqual(1);
  });

  it("fires onDecide with the right decision for each button", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    render(
      <PermissionModal open onOpenChange={() => undefined} request={request} onDecide={onDecide} />,
    );
    await user.click(screen.getByRole("button", { name: /Allow once/i }));
    expect(onDecide).toHaveBeenCalledWith("allowed_once");
    await user.click(screen.getByRole("button", { name: /Always allow/i }));
    expect(onDecide).toHaveBeenCalledWith("always_allowed");
    await user.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(onDecide).toHaveBeenCalledWith("denied");
  });

  it("respects label overrides", () => {
    render(
      <PermissionModal
        open
        onOpenChange={() => undefined}
        request={request}
        onDecide={() => undefined}
        labels={{ allow: "Yes, permitir" }}
      />,
    );
    expect(screen.getByRole("button", { name: /Yes, permitir/ })).toBeInTheDocument();
  });

  it("Esc closes the dialog AND fires onDecide('denied') (T4.4)", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <PermissionModal open onOpenChange={onOpenChange} request={request} onDecide={onDecide} />,
    );
    await user.keyboard("{Escape}");
    expect(onDecide).toHaveBeenCalledWith("denied");
    expect(onDecide).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("explicit Cancel button does not double-fire (T4.4)", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <PermissionModal open onOpenChange={onOpenChange} request={request} onDecide={onDecide} />,
    );
    await user.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(onDecide).toHaveBeenCalledWith("denied");
    expect(onDecide).toHaveBeenCalledTimes(1);
  });

  it("Allow button fires only 'allowed_once', not also 'denied' (T4.4)", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    render(
      <PermissionModal open onOpenChange={() => undefined} request={request} onDecide={onDecide} />,
    );
    await user.click(screen.getByRole("button", { name: /Allow once/i }));
    expect(onDecide).toHaveBeenCalledWith("allowed_once");
    expect(onDecide).not.toHaveBeenCalledWith("denied");
    expect(onDecide).toHaveBeenCalledTimes(1);
  });
});

describe("PermissionModal across openings", () => {
  it("reports denied for an Escape after the parent closed the previous opening itself", async () => {
    const user = userEvent.setup();
    const decisions: string[] = [];
    let show: () => void = () => undefined;
    function App() {
      const [open, setOpen] = useState(false);
      show = () => setOpen(true);
      return (
        <PermissionModal
          open={open}
          onOpenChange={setOpen}
          request={request}
          onDecide={(decision) => {
            decisions.push(decision);
            setOpen(false);
          }}
        />
      );
    }
    render(<App />);

    act(() => show());
    await user.click(screen.getByRole("button", { name: /allow once/i }));
    expect(decisions).toEqual(["allowed_once"]);

    act(() => show());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(decisions).toEqual(["allowed_once", "denied"]);
  });
});

describe("PermissionModal in use", () => {
  it("waits for the decision, says why it failed, and still denies on Escape", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn((decision: string) =>
      decision === "denied" ? undefined : Promise.reject(new Error("offline")),
    );
    render(<PermissionModal open onOpenChange={() => {}} request={request} onDecide={onDecide} />);
    await user.click(screen.getByRole("button", { name: "Allow once" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your answer was not sent: offline");
    await user.keyboard("{Escape}");
    expect(onDecide).toHaveBeenLastCalledWith("denied");
  });

  it("does not deny when it is closed while a decision is on its way", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn(() => new Promise<void>(() => undefined));
    render(<PermissionModal open onOpenChange={() => {}} request={request} onDecide={onDecide} />);
    await user.click(screen.getByRole("button", { name: "Allow once" }));
    await user.click(screen.getByRole("button", { name: "Always allow" }));
    await user.keyboard("{Escape}");
    expect(onDecide.mock.calls).toEqual([["allowed_once"]]);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("asks a whole question when no operation is given", () => {
    render(
      <PermissionModal
        open
        onOpenChange={() => {}}
        request={{ path: "/work", operations: [] }}
        onDecide={() => {}}
      />,
    );
    expect(screen.getByRole("dialog", { name: /Allow LoopZero to access files in/ })).toBeVisible();
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <PermissionModal open onOpenChange={() => {}} request={request} onDecide={() => {}} />
      </I18nProvider>,
    );
    expect(
      screen.getByRole("dialog", {
        name: "Vill du låta LoopZero läsa, redigera filer i /work/secret.env ?",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tillåt en gång" })).toBeInTheDocument();
  });
});
