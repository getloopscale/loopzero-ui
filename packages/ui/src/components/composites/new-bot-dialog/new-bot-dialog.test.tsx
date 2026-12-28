import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { NewBotDialog } from "./new-bot-dialog.js";

const TEMPLATES = [
  { id: "scout", name: "Scout", role: "Watches", face: { shape: "round", color: "blue" } },
  { id: "quill", name: "Quill", role: "Writes", face: { shape: "drop", color: "violet" } },
] as const;

function setup(onCreate: (request: unknown) => unknown = () => undefined) {
  const onOpenChange = vi.fn();
  render(
    <NewBotDialog
      open
      onOpenChange={onOpenChange}
      onCreate={onCreate}
      templates={[...TEMPLATES]}
    />,
  );
  return { onOpenChange, name: screen.getByRole("textbox", { name: /Name/ }) };
}

describe("NewBotDialog", () => {
  it("opens with the focus on the checked option", () => {
    setup();
    const custom = screen.getByRole("radio", { name: /Describe your own/ });
    expect(custom).toBeChecked();
    expect(custom).toHaveFocus();
  });

  it("creates from a template, with its name and face filled in", async () => {
    const onCreate = vi.fn();
    const { onOpenChange, name } = setup(onCreate);
    await userEvent.click(screen.getByRole("radio", { name: /Quill/ }));
    expect(name).toHaveValue("Quill");
    await userEvent.click(screen.getByRole("button", { name: "Create bot" }));
    expect(onCreate).toHaveBeenCalledWith({
      kind: "template",
      templateId: "quill",
      name: "Quill",
      face: { shape: "drop", color: "violet" },
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("keeps a typed name when the template changes", async () => {
    const { name } = setup();
    await userEvent.type(name, "Ada");
    await userEvent.click(screen.getByRole("radio", { name: /Scout/ }));
    expect(name).toHaveValue("Ada");
  });

  it("creates from a description only when there is one", async () => {
    const onCreate = vi.fn();
    const { name } = setup(onCreate);
    await userEvent.type(name, "Ada");
    expect(screen.getByRole("button", { name: "Create bot" })).toBeDisabled();
    await userEvent.type(screen.getByRole("textbox", { name: /What should it do/ }), "Read mail");
    await userEvent.click(screen.getByRole("button", { name: "Create bot" }));
    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "description", description: "Read mail", name: "Ada" }),
    );
  });

  it("waits for a description as long as the product asks", async () => {
    render(
      <NewBotDialog open onOpenChange={vi.fn()} onCreate={vi.fn()} minDescriptionLength={10} />,
    );
    await userEvent.type(screen.getByRole("textbox", { name: /Name/ }), "Ada");
    const job = screen.getByRole("textbox", { name: /What should it do/ });
    await userEvent.type(job, "Read mail ");
    expect(screen.getByRole("button", { name: "Create bot" })).toBeDisabled();
    await userEvent.type(job, "daily");
    expect(screen.getByRole("button", { name: "Create bot" })).toBeEnabled();
  });

  it("stays open while it creates and after a failure", async () => {
    let fail = (_: Error) => {};
    const { onOpenChange } = setup(
      () =>
        new Promise((_, reject) => {
          fail = reject;
        }),
    );
    await userEvent.click(screen.getByRole("radio", { name: /Quill/ }));
    await userEvent.click(screen.getByRole("button", { name: "Create bot" }));
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
    fail(new Error("No credit left"));
    expect(await screen.findByRole("alert")).toHaveTextContent("No credit left");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: /Name/ })).toHaveValue("Quill");
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <NewBotDialog open onOpenChange={() => undefined} onCreate={() => undefined} />
      </I18nProvider>,
    );
    expect(screen.getByRole("dialog", { name: "Ny bot" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Stäng" })).toBeInTheDocument();
  });

  it("offers no way to close while the bot is being created", async () => {
    setup(() => new Promise(() => undefined));
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: /Quill/ }));
    await userEvent.click(screen.getByRole("button", { name: "Create bot" }));
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });
});
