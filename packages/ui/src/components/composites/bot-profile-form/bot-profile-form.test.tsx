import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotProfileForm } from "./bot-profile-form.js";

const PROFILE = {
  name: "Quill",
  role: "Writes",
  voice: "",
  instructions: "",
  face: { shape: "drop", color: "violet" },
  enabled: true,
} as const;

describe("BotProfileForm", () => {
  it("saves what was edited, trimmed, and says so", async () => {
    const onSave = vi.fn();
    render(<BotProfileForm defaultValue={PROFILE} onSave={onSave} />);
    const name = screen.getByRole("textbox", { name: /Name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "  Ink ");
    await userEvent.click(screen.getByRole("radio", { name: "Teal" }));
    await userEvent.click(screen.getByRole("switch", { name: "Turned on" }));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith({
      ...PROFILE,
      name: "Ink",
      face: { shape: "drop", color: "teal" },
      enabled: false,
    });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    await userEvent.type(name, "y");
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("keeps the lines of the voice", async () => {
    const onSave = vi.fn();
    const voice = "Short sentences.\nNo jokes.";
    render(<BotProfileForm defaultValue={{ ...PROFILE, voice }} onSave={onSave} />);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith({ ...PROFILE, voice });
    expect(screen.getByRole("textbox", { name: "Voice" })).toHaveValue(voice);
  });

  it("takes as many characters as the product allows", async () => {
    render(
      <BotProfileForm
        defaultValue={{ ...PROFILE, role: "" }}
        onSave={vi.fn()}
        maxLengths={{ role: 3 }}
      />,
    );
    const role = screen.getByRole("textbox", { name: "Role" });
    await userEvent.type(role, "Writer");
    expect(role).toHaveValue("Wri");
  });

  it("keeps what was typed when saving fails", async () => {
    render(
      <BotProfileForm
        defaultValue={PROFILE}
        onSave={() => Promise.reject(new Error("Name taken"))}
      />,
    );
    const role = screen.getByRole("textbox", { name: "Role" });
    await userEvent.type(role, " posts");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Name taken");
    expect(role).toHaveValue("Writes posts");
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("does not save a bot without a name", async () => {
    const onSave = vi.fn();
    render(<BotProfileForm defaultValue={{ ...PROFILE, name: "" }} onSave={onSave} />);
    await userEvent.type(screen.getByRole("textbox", { name: /Name/ }), "   {Enter}");
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <BotProfileForm defaultValue={PROFILE} onSave={() => undefined} />,
    );
  });

  it("holds the fields while it saves, so nothing typed is taken for saved", async () => {
    let finish = () => {};
    render(
      <BotProfileForm
        defaultValue={PROFILE}
        onSave={() =>
          new Promise<void>((resolve) => {
            finish = resolve;
          })
        }
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    for (const field of screen.getAllByRole("textbox")) expect(field).toBeDisabled();
    expect(screen.getByRole("switch")).toBeDisabled();
    finish();
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Role" })).toBeEnabled();
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <BotProfileForm defaultValue={PROFILE} onSave={() => undefined} />
      </I18nProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Roll" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Spara" })).toBeInTheDocument();
  });
});
