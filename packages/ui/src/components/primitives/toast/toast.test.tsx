import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { Toast } from "./toast.js";
import { Toaster, useToast } from "./toaster.js";

function FireToast({
  variant,
  title,
  description,
}: {
  variant?: "default" | "info" | "success" | "warning" | "destructive";
  title?: string;
  description?: string;
}) {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast({ title, description, variant, duration: null })}>
      fire
    </button>
  );
}

describe("Toast", () => {
  it("renders a toast title and description fired through useToast", async () => {
    const user = userEvent.setup();
    render(
      <Toaster>
        <FireToast title="Deployed" description="Build #128 succeeded" variant="success" />
      </Toaster>,
    );
    await user.click(screen.getByRole("button", { name: "fire" }));
    expect(await screen.findByText("Deployed")).toBeInTheDocument();
    expect(screen.getByText("Build #128 succeeded")).toBeInTheDocument();
  });

  it("throws when useToast is called outside <Toaster>", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      act(() => {
        render(<FireToast title="x" />);
      }),
    ).toThrow(/useToast must be used inside <Toaster>/);
    spy.mockRestore();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <Toaster>
        <FireToast title="Deployed" description="Build #128 succeeded" variant="success" />
      </Toaster>,
    );
  });

  // HIGH-009 / T6.2: compound displayName chain.

  // T1.3 — size prop (theming-and-sizes plan)
  it("applies p-3 + text-body-sm when size='sm'", () => {
    render(
      <Toast.Provider>
        <Toast size="sm" open>
          <Toast.Title>tiny</Toast.Title>
        </Toast>
        <Toast.Viewport />
      </Toast.Provider>,
    );
    const root = screen.getByText("tiny").closest("[role=status],[role=alert],li");
    expect(root?.className ?? "").toMatch(/p-3/);
    expect(root?.className ?? "").toMatch(/text-body-sm/);
  });

  it("applies p-4 + text-body-md when size omitted (default md)", () => {
    render(
      <Toast.Provider>
        <Toast open>
          <Toast.Title>regular</Toast.Title>
        </Toast>
        <Toast.Viewport />
      </Toast.Provider>,
    );
    const root = screen.getByText("regular").closest("[role=status],[role=alert],li");
    expect(root?.className ?? "").toMatch(/p-4/);
    expect(root?.className ?? "").toMatch(/text-body-md/);
  });

  it("applies p-5 + text-body-lg when size='lg'", () => {
    render(
      <Toast.Provider>
        <Toast size="lg" open>
          <Toast.Title>banner</Toast.Title>
        </Toast>
        <Toast.Viewport />
      </Toast.Provider>,
    );
    const root = screen.getByText("banner").closest("[role=status],[role=alert],li");
    expect(root?.className ?? "").toMatch(/p-5/);
    expect(root?.className ?? "").toMatch(/text-body-lg/);
  });

  it("preserves variant when size is set", () => {
    render(
      <Toast.Provider>
        <Toast variant="destructive" size="sm" open>
          <Toast.Title>oops</Toast.Title>
        </Toast>
        <Toast.Viewport />
      </Toast.Provider>,
    );
    const root = screen.getByText("oops").closest("[role=status],[role=alert],li");
    expect(root?.className ?? "").toMatch(/border-destructive\/50/);
  });
});

function FireAction() {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        toast({
          title: "Deleted",
          duration: null,
          action: { label: <b>Undo</b>, altText: "Undo the deletion", onClick: () => {} },
        })
      }
    >
      fire
    </button>
  );
}

describe("Toaster words", () => {
  it("announces an action whose label is not text by its altText", async () => {
    const user = userEvent.setup();
    render(
      <Toaster>
        <FireAction />
      </Toaster>,
    );
    await user.click(screen.getByRole("button", { name: "fire" }));
    const action = await screen.findByRole("button", { name: "Undo" });
    // Radix reads this attribute aloud in place of the button.
    expect(action.closest("[data-radix-toast-announce-alt]")).toHaveAttribute(
      "data-radix-toast-announce-alt",
      "Undo the deletion",
    );
  });

  it("names the region and the close button in Swedish", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider locale="sv">
        <Toaster>
          <FireToast title="Klar" />
        </Toaster>
      </I18nProvider>,
    );
    expect(screen.getByRole("region", { name: "Aviseringar (F8)" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "fire" }));
    expect(await screen.findByRole("button", { name: "Stäng" })).toBeInTheDocument();
  });
});
