import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { FolderContextCard, type FolderEntry } from "./folder-context-card.js";

const entries: FolderEntry[] = [
  {
    id: "src",
    name: "src",
    kind: "folder",
    open: true,
    children: [{ id: "index", name: "index.ts", kind: "file" }],
  },
  { id: "readme", name: "README.md", kind: "file" },
];

describe("FolderContextCard", () => {
  it("renders the root entries", () => {
    render(<FolderContextCard entries={entries} />);
    expect(screen.getByText("src")).toBeInTheDocument();
    expect(screen.getByText("README.md")).toBeInTheDocument();
  });

  it("renders nested children when the folder is open", () => {
    render(<FolderContextCard entries={entries} />);
    expect(screen.getByText("index.ts")).toBeInTheDocument();
  });

  it("triggers onEntryClick with the entry id", async () => {
    const user = userEvent.setup();
    const onEntryClick = vi.fn();
    render(<FolderContextCard entries={entries} onEntryClick={onEntryClick} />);
    await user.click(screen.getByText("README.md"));
    expect(onEntryClick).toHaveBeenCalledWith("readme");
  });

  it("tells whether a folder with children is open", () => {
    const { rerender } = render(<FolderContextCard entries={entries} />);
    expect(screen.getByRole("button", { name: "src" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "README.md" })).not.toHaveAttribute("aria-expanded");
    rerender(<FolderContextCard entries={entries.map((entry) => ({ ...entry, open: false }))} />);
    expect(screen.getByRole("button", { name: "src" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("FolderContextCard: states and access", () => {
  it("keeps rows out of the tab order when nothing handles a click", () => {
    render(<FolderContextCard entries={entries} />);
    expect(screen.getByRole("button", { name: "README.md" })).toBeDisabled();
  });

  it("says when there are no entries, in the locale of the page", () => {
    const { rerender } = render(<FolderContextCard entries={[]} />);
    expect(screen.getByText("No files.")).toBeInTheDocument();
    rerender(
      <I18nProvider locale="sv">
        <FolderContextCard entries={[]} />
      </I18nProvider>,
    );
    expect(screen.getByText("Inga filer.")).toBeInTheDocument();
  });
});
