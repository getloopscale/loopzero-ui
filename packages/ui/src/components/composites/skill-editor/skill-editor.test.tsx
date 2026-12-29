import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { SkillEditor } from "./skill-editor.js";

describe("SkillEditor", () => {
  it("renders empty form for create flow", () => {
    render(<SkillEditor onSave={() => undefined} />);
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
    expect(screen.getByRole("button", { name: /create skill/i })).toBeInTheDocument();
  });

  it("pre-fills name and description when editing", () => {
    render(
      <SkillEditor
        initial={{
          id: "s1",
          name: "diff-explainer",
          description: "Explain diffs in English",
          source: "user",
          state: "enabled",
        }}
        onSave={() => undefined}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("diff-explainer");
    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
  });

  it("disables save until name is filled", async () => {
    const user = userEvent.setup();
    render(<SkillEditor onSave={() => undefined} />);
    const save = screen.getByRole("button", { name: /create skill/i });
    expect(save).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "Name" }), "n");
    expect(save).not.toBeDisabled();
  });

  it("saves with parsed allowedTools and triggers arrays", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<SkillEditor onSave={onSave} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "explainer");
    await user.type(screen.getByLabelText(/Allowed tools/i), "Read, Grep");
    await user.type(screen.getByLabelText(/Triggers/i), "explain, summarize");
    await user.click(screen.getByRole("button", { name: /create skill/i }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "explainer",
        allowedTools: ["Read", "Grep"],
        triggers: ["explain", "summarize"],
        source: "user",
        state: "enabled",
      }),
    );
  });
});

describe("SkillEditor in use", () => {
  it("keeps what was typed when saving fails, and saves again", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValueOnce(new Error("offline"));
    render(<SkillEditor initial={{ id: "s1", name: "explainer" }} onSave={onSave} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), " two");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your changes were not saved: offline",
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("explainer two");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("saves once and takes no change while saving", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(() => new Promise<void>(() => undefined));
    const onDelete = vi.fn();
    render(
      <SkillEditor initial={{ id: "s1", name: "explainer" }} onSave={onSave} onDelete={onDelete} />,
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await user.click(screen.getByRole("button", { name: "Saving" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.type(screen.getByRole("textbox", { name: "Name" }), "{Enter} two");
    await user.click(screen.getByRole("button", { name: "Chat" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("explainer");
    expect(screen.getByRole("button", { name: "Chat" })).toHaveAttribute("aria-pressed", "false");
  });

  it("says why deleting failed", async () => {
    const user = userEvent.setup();
    render(
      <SkillEditor
        initial={{ id: "s1", name: "explainer" }}
        onSave={() => {}}
        onDelete={() => Promise.reject(new Error("in use"))}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nothing was deleted: in use");
  });

  it("ties the labels to the select and to the modes", async () => {
    const user = userEvent.setup();
    render(<SkillEditor onSave={() => {}} />);
    expect(screen.getByLabelText("Source")).toBe(
      screen.getByRole("combobox", { name: "Select skill source" }),
    );
    const modes = screen.getByRole("group", { name: "Active modes" });
    await user.click(screen.getByRole("button", { name: "Code" }));
    expect(modes).toHaveAccessibleDescription("Only visible in: Code.");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<SkillEditor onSave={() => {}} />);
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <SkillEditor onSave={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Namn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skapa färdighet" })).toBeInTheDocument();
  });

  it("asks only for what the app uses", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<SkillEditor fields={["triggers"]} onSave={onSave} />);
    expect(screen.getByLabelText(/Triggers/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Allowed tools/i)).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
    await user.type(screen.getByRole("textbox", { name: "Name" }), "explainer");
    await user.click(screen.getByRole("button", { name: /create skill/i }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ name: "explainer" }));
  });

  it("keeps what a hidden field held", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const initial = {
      id: "s1",
      name: "explainer",
      allowedTools: ["Read"],
      state: "disabled",
    } as const;
    render(
      <SkillEditor fields={[]} initial={{ ...initial, allowedTools: ["Read"] }} onSave={onSave} />,
    );
    await user.click(screen.getByRole("button", { name: /save changes/i }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining(initial));
  });
});
