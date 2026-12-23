import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotGallery, type GalleryBot } from "./bot-gallery.js";

const PATCH = {
  id: "patch",
  name: "Patch",
  role: "Fixes bugs",
  category: "Engineering",
  author: "Acme",
};
const BOTS: GalleryBot[] = [
  PATCH,
  { id: "quill", name: "Quill", role: "Escreve a análise", category: "Marketing" },
  { id: "tally", name: "Tally", role: "Files receipts", category: "Finance", added: true },
];
const names = () => screen.queryAllByRole("heading", { level: 3 }).map((one) => one.textContent);

describe("BotGallery", () => {
  it("filters by category and goes back to every bot", async () => {
    render(<BotGallery bots={BOTS} />);
    await userEvent.click(screen.getByRole("button", { name: "Marketing" }));
    expect(names()).toEqual(["Quill"]);
    expect(screen.getByRole("status")).toHaveTextContent("1 bot");
    await userEvent.click(screen.getByRole("button", { name: "All" }));
    expect(names()).toHaveLength(3);
  });

  it("finds a bot by any of its words, in any order and without the accent", async () => {
    render(<BotGallery bots={BOTS} />);
    const search = screen.getByRole("searchbox", { name: "Search bots" });
    await userEvent.type(search, "analise quill");
    expect(names()).toEqual(["Quill"]);
    await userEvent.clear(search);
    await userEvent.type(search, "acme");
    expect(names()).toEqual(["Patch"]);
  });

  it("offers a way out when nothing matches", async () => {
    render(<BotGallery bots={BOTS} />);
    await userEvent.type(screen.getByRole("searchbox"), "zebra");
    expect(screen.getByText("No bot matches")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear the search" }));
    expect(names()).toHaveLength(3);
  });

  it("shows every bot again when the chosen category is gone", async () => {
    const { rerender } = render(<BotGallery bots={BOTS} />);
    await userEvent.click(screen.getByRole("button", { name: "Finance" }));
    rerender(<BotGallery bots={BOTS.slice(0, 2)} />);
    expect(names()).toEqual(["Patch", "Quill"]);
  });

  it("adds a bot once and does not offer one the team has", async () => {
    let finish = () => {};
    const onAdd = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(<BotGallery bots={BOTS} onAdd={onAdd} />);
    expect(screen.getAllByRole("button", { name: "Add" })).toHaveLength(2);
    expect(screen.getByText("Added")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add", description: "Patch" }));
    expect(screen.getByRole("button", { name: "Adding" })).toBeDisabled();
    expect(onAdd).toHaveBeenCalledExactlyOnceWith("patch");
    finish();
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Add" })).toHaveLength(2));
  });

  it("says on the card why a bot was not added", async () => {
    render(<BotGallery bots={BOTS} onAdd={() => Promise.reject(new Error("No seat left"))} />);
    await userEvent.click(screen.getByRole("button", { name: "Add", description: "Quill" }));
    const card = screen.getByRole("heading", { name: "Quill" }).closest("li") as HTMLElement;
    expect(await within(card).findByRole("alert")).toHaveTextContent("No seat left");
  });

  it("tells loading, failure and an empty gallery apart", async () => {
    const onRetry = vi.fn();
    const { rerender } = render(<BotGallery bots={[]} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading bots");
    rerender(<BotGallery bots={[]} error="Timed out" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
    rerender(<BotGallery bots={[]} />);
    expect(screen.getByText("No ready-made bots yet")).toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotGallery bots={BOTS} onAdd={() => undefined} />);
  });

  it("moves the focus to the result when the button it was on is gone", async () => {
    function Team() {
      const [added, setAdded] = useState(false);
      return (
        <BotGallery bots={[{ ...PATCH, added }]} onAdd={() => Promise.resolve(setAdded(true))} />
      );
    }
    render(<Team />);
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    await waitFor(() => expect(screen.getByText("Added")).toHaveFocus());
  });

  it("gives the focus to the search when it clears it", async () => {
    render(<BotGallery bots={BOTS} />);
    await userEvent.type(screen.getByRole("searchbox"), "zebra");
    await userEvent.click(screen.getByRole("button", { name: "Clear the search" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("says it failed even when the failure brings no message", async () => {
    render(<BotGallery bots={[PATCH]} onAdd={() => Promise.reject(new Error())} />);
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/^The bot was not added$/);
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <BotGallery bots={BOTS} />
      </I18nProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("3 botar");
    expect(screen.getByText("Av Acme")).toBeInTheDocument();
  });
});
