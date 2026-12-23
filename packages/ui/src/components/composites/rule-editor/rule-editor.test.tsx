import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { RuleEditor } from "./rule-editor.js";

describe("RuleEditor", () => {
  it("renders empty form for create flow", () => {
    render(<RuleEditor onSave={() => undefined} />);
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("");
    expect(screen.getByRole("button", { name: /create rule/i })).toBeInTheDocument();
  });

  it("pre-fills fields when initial is provided", () => {
    render(
      <RuleEditor
        initial={{
          id: "r1",
          title: "Use snap",
          body: "Always pass snap, never stiffness.",
          scope: "project",
          state: "enabled",
          tags: ["style"],
        }}
        onSave={() => undefined}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("Use snap");
    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
  });

  it("disables save until title and body are filled", async () => {
    const user = userEvent.setup();
    render(<RuleEditor onSave={() => undefined} />);
    const save = screen.getByRole("button", { name: /create rule/i });
    expect(save).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "Title" }), "x");
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText(/Body/i), "y");
    expect(save).not.toBeDisabled();
  });

  it("calls onSave with the trimmed draft", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<RuleEditor onSave={onSave} />);
    await user.type(screen.getByRole("textbox", { name: "Title" }), "  My rule  ");
    await user.type(screen.getByLabelText(/Body/i), "  body  ");
    await user.type(screen.getByLabelText(/Tags/i), "  a, b ");
    await user.click(screen.getByRole("button", { name: /create rule/i }));
    expect(onSave).toHaveBeenCalledWith({
      id: undefined,
      title: "My rule",
      body: "body",
      scope: "global",
      state: "enabled",
      tags: ["a", "b"],
    });
  });

  it("calls onCancel and onDelete when their buttons are clicked", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onDelete = vi.fn();
    render(
      <RuleEditor
        initial={{ id: "r1", title: "x", body: "y", scope: "global", state: "enabled" }}
        onSave={() => undefined}
        onCancel={onCancel}
        onDelete={onDelete}
      />,
    );
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    await user.click(screen.getByRole("button", { name: /delete/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});

describe("RuleEditor in use", () => {
  it("keeps what was typed when saving fails, and saves again", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValueOnce(new Error("offline"));
    render(
      <RuleEditor
        initial={{ id: "r1", title: "Tests first", body: "Write the test." }}
        onSave={onSave}
      />,
    );
    await user.type(screen.getByRole("textbox", { name: "Title" }), " two");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your changes were not saved: offline",
    );
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("Tests first two");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("saves once and takes no change while saving", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(() => new Promise<void>(() => undefined));
    const onDelete = vi.fn();
    render(
      <RuleEditor
        initial={{ id: "r1", title: "Tests first", body: "Write the test." }}
        onSave={onSave}
        onDelete={onDelete}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await user.click(screen.getByRole("button", { name: "Saving" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.type(screen.getByRole("textbox", { name: "Title" }), "{Enter} two");
    await user.click(screen.getByRole("button", { name: "Chat" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("Tests first");
    expect(screen.getByRole("button", { name: "Chat" })).toHaveAttribute("aria-pressed", "false");
  });

  it("says why deleting failed", async () => {
    const user = userEvent.setup();
    render(
      <RuleEditor
        initial={{ id: "r1", title: "Tests first", body: "Write the test." }}
        onSave={() => {}}
        onDelete={() => Promise.reject(new Error("in use"))}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nothing was deleted: in use");
  });

  it("ties the labels to the select and to the modes", async () => {
    const user = userEvent.setup();
    render(<RuleEditor onSave={() => {}} />);
    expect(screen.getByLabelText("Scope")).toBe(
      screen.getByRole("combobox", { name: "Select rule scope" }),
    );
    const modes = screen.getByRole("group", { name: "Active modes" });
    await user.click(screen.getByRole("button", { name: "Code" }));
    expect(modes).toHaveAccessibleDescription("Only visible in: Code.");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<RuleEditor onSave={() => {}} />);
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <RuleEditor onSave={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Titel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skapa regel" })).toBeInTheDocument();
  });
});
