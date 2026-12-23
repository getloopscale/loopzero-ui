import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { AgentEditor } from "./agent-editor.js";

const models = [
  { id: "opus-4-7", label: "Opus 4.7" },
  { id: "sonnet-4-6", label: "Sonnet 4.6" },
];

describe("AgentEditor", () => {
  it("renders empty form for create flow", () => {
    render(<AgentEditor onSave={() => undefined} />);
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
    expect(screen.getByRole("button", { name: /create agent/i })).toBeInTheDocument();
  });

  it("pre-fills fields when editing", () => {
    render(
      <AgentEditor
        initial={{
          id: "a1",
          name: "Coder",
          initials: "CO",
          description: "Writes code",
          tone: "primary",
        }}
        onSave={() => undefined}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Coder");
    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
  });

  it("disables save until name is filled", async () => {
    const user = userEvent.setup();
    render(<AgentEditor onSave={() => undefined} />);
    const save = screen.getByRole("button", { name: /create agent/i });
    expect(save).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "Name" }), "n");
    expect(save).not.toBeDisabled();
  });

  it("uppercases initials and clips to 2 chars", async () => {
    const user = userEvent.setup();
    render(<AgentEditor onSave={() => undefined} />);
    await user.type(screen.getByLabelText("Initials"), "codr");
    expect(screen.getByLabelText("Initials")).toHaveValue("CO");
  });

  it("saves with parsed allowedTools and selected skills", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <AgentEditor
        onSave={onSave}
        models={models}
        skills={[
          { id: "sk1", label: "diff-explainer" },
          { id: "sk2", label: "test-runner" },
        ]}
      />,
    );
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Reviewer");
    await user.type(screen.getByLabelText(/Allowed tools/i), "Read, Grep");
    await user.click(screen.getByRole("button", { name: "test-runner", pressed: false }));
    await user.click(screen.getByRole("button", { name: /create agent/i }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Reviewer",
        allowedTools: ["Read", "Grep"],
        skillIds: ["sk2"],
        model: "opus-4-7",
      }),
    );
  });
});

describe("AgentEditor in use", () => {
  it("keeps what was typed when saving fails, and saves again", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValueOnce(new Error("offline"));
    render(<AgentEditor initial={{ id: "a1", name: "Reviewer" }} onSave={onSave} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), " two");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your changes were not saved: offline",
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Reviewer two");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("saves once and takes no change while saving", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(() => new Promise<void>(() => undefined));
    const onDelete = vi.fn();
    render(
      <AgentEditor initial={{ id: "a1", name: "Reviewer" }} onSave={onSave} onDelete={onDelete} />,
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await user.click(screen.getByRole("button", { name: "Saving" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.type(screen.getByRole("textbox", { name: "Name" }), "{Enter} two");
    await user.click(screen.getByRole("button", { name: "Chat" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Reviewer");
    expect(screen.getByRole("button", { name: "Chat" })).toHaveAttribute("aria-pressed", "false");
  });

  it("says why deleting failed", async () => {
    const user = userEvent.setup();
    render(
      <AgentEditor
        initial={{ id: "a1", name: "Reviewer" }}
        onSave={() => {}}
        onDelete={() => Promise.reject(new Error("in use"))}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nothing was deleted: in use");
  });

  it("ties the labels to the select and to the modes", async () => {
    const user = userEvent.setup();
    render(<AgentEditor onSave={() => {}} />);
    expect(screen.getByLabelText("Tone")).toBe(
      screen.getByRole("combobox", { name: "Select tone" }),
    );
    const modes = screen.getByRole("group", { name: "Active modes" });
    await user.click(screen.getByRole("button", { name: "Code" }));
    expect(modes).toHaveAccessibleDescription("Only visible in: Code.");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<AgentEditor onSave={() => {}} />);
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <AgentEditor onSave={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Namn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skapa agent" })).toBeInTheDocument();
  });
});
