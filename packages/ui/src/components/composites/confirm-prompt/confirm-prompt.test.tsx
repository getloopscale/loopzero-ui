import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { ConfirmPrompt } from "./confirm-prompt.js";

describe("ConfirmPrompt", () => {
  it("renders the question, badge, and default Confirm/Cancel buttons", () => {
    render(<ConfirmPrompt question="Deploy to production?" badge="Deploy" />);
    expect(screen.getByText("Deploy to production?")).toBeInTheDocument();
    expect(screen.getByText("Deploy")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /confirm/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
  });

  it("uses custom button labels when provided", () => {
    render(
      <ConfirmPrompt question="Delete the cluster?" confirmLabel="Delete" cancelLabel="Keep it" />,
    );
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep it" })).toBeInTheDocument();
  });

  it("fires onConfirm and onCancel on the respective buttons", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ConfirmPrompt question="q" onConfirm={onConfirm} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("renders a destructive confirm action when variant=destructive", () => {
    render(
      <ConfirmPrompt
        question="Delete the cluster?"
        variant="destructive"
        confirmLabel="Delete"
        onConfirm={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(screen.getByRole("alertdialog", { name: "Delete the cluster?" })).toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <ConfirmPrompt
        question="Deploy to production?"
        badge="Deploy"
        description="This rolls out v2.3.0 to all regions."
        onConfirm={() => undefined}
        onCancel={() => undefined}
      />,
    );
  });
});

describe("ConfirmPrompt in use", () => {
  it("waits for the answer and says why it failed", async () => {
    const user = userEvent.setup();
    let fail: (cause: Error) => void = () => undefined;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((_, reject) => {
          fail = reject;
        }),
    );
    const onCancel = vi.fn();
    render(<ConfirmPrompt question="q" onConfirm={onConfirm} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.getByRole("status")).toHaveTextContent("Sending your answer");
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    fail(new Error("offline"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your answer was not sent: offline");
  });

  it("is described by its second line", () => {
    render(
      <ConfirmPrompt question="Delete?" variant="destructive" description="There is no undo." />,
    );
    expect(screen.getByRole("alertdialog")).toHaveAccessibleDescription("There is no undo.");
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <ConfirmPrompt question="q" />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Bekräfta" })).toBeInTheDocument();
  });
});
