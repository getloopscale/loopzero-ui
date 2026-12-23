import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { ApprovalCard } from "./approval-card.js";

describe("ApprovalCard", () => {
  it("renders title and request", () => {
    render(
      <ApprovalCard
        title="Run destructive command?"
        request="rm -rf node_modules"
        onApprove={() => undefined}
        onDeny={() => undefined}
      />,
    );
    expect(screen.getByText("Run destructive command?")).toBeInTheDocument();
    expect(screen.getByText("rm -rf node_modules")).toBeInTheDocument();
  });

  it("does not render buttons when no callbacks are provided", () => {
    render(<ApprovalCard title="x" request="y" />);
    expect(screen.queryByRole("button", { name: /approve/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /deny/i })).toBeNull();
  });

  it("calls onApprove and onDeny", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    render(<ApprovalCard title="x" request="y" onApprove={onApprove} onDeny={onDeny} />);
    await user.click(screen.getByRole("button", { name: /deny/i }));
    await user.click(screen.getByRole("button", { name: /approve/i }));
    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  it("renders Always-allow only when callback provided", () => {
    const { rerender } = render(<ApprovalCard title="x" request="y" />);
    expect(screen.queryByRole("button", { name: /always/i })).toBeNull();
    rerender(<ApprovalCard title="x" request="y" onAlways={() => undefined} />);
    expect(screen.getByRole("button", { name: /always/i })).toBeInTheDocument();
  });

  it("uses destructive variant role styling for severity=destructive", () => {
    render(
      <ApprovalCard
        severity="destructive"
        title="Delete folder?"
        request="rm -rf src"
        onApprove={() => undefined}
      />,
    );
    expect(screen.getByRole("alertdialog", { name: "Delete folder?" })).toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <ApprovalCard
        title="Run destructive command?"
        request="rm -rf node_modules"
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
  });

  it("names the bot that asks", () => {
    render(<ApprovalCard title="Publish?" request="post.md" requestedBy={{ name: "Quill" }} />);
    expect(screen.getByRole("alertdialog", { name: "Publish?" })).toHaveTextContent("Quill");
  });
});

describe("ApprovalCard in use", () => {
  it("waits for the answer and says why it failed", async () => {
    const user = userEvent.setup();
    let fail: (cause: Error) => void = () => undefined;
    const onApprove = vi.fn(
      () =>
        new Promise<void>((_, reject) => {
          fail = reject;
        }),
    );
    const onDeny = vi.fn();
    render(<ApprovalCard title="x" request="y" onApprove={onApprove} onDeny={onDeny} />);
    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(screen.getByRole("status")).toHaveTextContent("Sending your answer");
    await user.click(screen.getByRole("button", { name: "Approve" }));
    await user.click(screen.getByRole("button", { name: "Deny" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(onDeny).not.toHaveBeenCalled();

    fail(new Error("offline"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your answer was not sent: offline");
    // Waiting does not take the focus away from the button that was pressed last.
    expect(screen.getByRole("button", { name: "Deny" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("is described by the request, and lets the keyboard scroll the details", () => {
    render(<ApprovalCard title="Delete?" request="rm -rf src" details="all of it" />);
    expect(screen.getByRole("alertdialog")).toHaveAccessibleDescription("rm -rf src");
    expect(screen.getByRole("region", { name: "Details", hidden: true })).toHaveAttribute(
      "tabindex",
      "0",
    );
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <ApprovalCard title="x" request="y" onApprove={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Godkänn" })).toBeInTheDocument();
  });
});
