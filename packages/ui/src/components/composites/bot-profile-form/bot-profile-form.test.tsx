import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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
});
