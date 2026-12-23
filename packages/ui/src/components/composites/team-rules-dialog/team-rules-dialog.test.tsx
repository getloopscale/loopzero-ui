import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { TeamRulesDialog } from "./team-rules-dialog.js";

describe("TeamRulesDialog", () => {
  it("saves the edited rules and closes", async () => {
    const onSave = vi.fn();
    const onOpenChange = vi.fn();
    render(<TeamRulesDialog open onOpenChange={onOpenChange} rules="Ask" onSave={onSave} />);
    expect(screen.getByRole("button", { name: "Save rules" })).toBeDisabled();
    await userEvent.type(screen.getByRole("textbox", { name: "Rules" }), " first");
    await userEvent.click(screen.getByRole("button", { name: "Save rules" }));
    expect(onSave).toHaveBeenCalledWith("Ask first");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("restores the original rules, and offers it only when they differ", async () => {
    render(
      <TeamRulesDialog
        open
        onOpenChange={() => undefined}
        rules="Mine"
        originalRules="Original"
        onSave={() => undefined}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Restore the original rules" }));
    expect(screen.getByRole("textbox", { name: "Rules" })).toHaveValue("Original");
    expect(screen.queryByRole("button", { name: "Restore the original rules" })).toBeNull();
  });

  it("keeps the text when saving fails", async () => {
    const onOpenChange = vi.fn();
    render(
      <TeamRulesDialog
        open
        onOpenChange={onOpenChange}
        rules="Ask"
        onSave={() => Promise.reject(new Error("Owner only"))}
      />,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Rules" }), "!");
    await userEvent.click(screen.getByRole("button", { name: "Save rules" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Owner only");
    expect(screen.getByRole("textbox", { name: "Rules" })).toHaveValue("Ask!");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("gives the focus to the text it restored", async () => {
    render(
      <TeamRulesDialog
        open
        onOpenChange={() => undefined}
        rules="Mine"
        originalRules="Original"
        onSave={() => undefined}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Restore the original rules" }));
    expect(screen.getByRole("textbox", { name: "Rules" })).toHaveFocus();
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <TeamRulesDialog open onOpenChange={() => undefined} rules="Ask" onSave={() => undefined} />
      </I18nProvider>,
    );
    expect(screen.getByRole("dialog", { name: "Teamets regler" })).toBeInTheDocument();
  });

  it("offers no way to close while the rules are being saved", async () => {
    render(
      <TeamRulesDialog
        open
        onOpenChange={() => undefined}
        rules="Ask"
        onSave={() => new Promise(() => undefined)}
      />,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: "Rules" }), " first");
    await userEvent.click(screen.getByRole("button", { name: "Save rules" }));
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });
});
