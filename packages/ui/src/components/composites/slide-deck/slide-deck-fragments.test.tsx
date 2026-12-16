import { fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SlideDeck } from "./slide-deck.js";

function status(container: ParentNode): string | null | undefined {
  return container.querySelector('[role="status"]')?.textContent;
}

// Each slide renders through the real markdown pipeline, whose first run loads its modules on
// demand. On a loaded machine that first render took longer than the default 5s wait, so the
// waits for rendered content get more time; the assertions are unchanged.
const RENDER_WAIT = { timeout: 15_000 };

describe("<SlideDeck> fragments", () => {
  const fragmentDeck = "# A\n\n---\n\n# B\n\n* one\n* two\n\n---\n\n# C";

  function shownItems(container: ParentNode): string[] {
    return Array.from(container.querySelectorAll<HTMLLIElement>("[data-slot=slides-view] li"))
      .filter((li) => li.style.visibility !== "hidden")
      .map((li) => li.textContent ?? "");
  }

  it("reveals one star list item per Next press before moving to the next slide", async () => {
    const { container } = render(<SlideDeck slides={fragmentDeck} enableHashRouting={false} />);
    await waitFor(() => expect(status(container)).toBe("Slide 1 of 3"));

    fireEvent.keyDown(document, { key: "ArrowRight" });
    await waitFor(
      () => expect(container.querySelectorAll("[data-slot=slides-view] li")).toHaveLength(2),
      RENDER_WAIT,
    );
    expect(shownItems(container)).toEqual([]);

    fireEvent.keyDown(document, { key: "ArrowRight" });
    await waitFor(() => expect(shownItems(container)).toEqual(["one"]));

    fireEvent.keyDown(document, { key: "ArrowRight" });
    await waitFor(() => expect(shownItems(container)).toEqual(["one", "two"]));
    expect(status(container)).toBe("Slide 2 of 3");

    fireEvent.keyDown(document, { key: "ArrowRight" });
    await waitFor(() => expect(status(container)).toBe("Slide 3 of 3"));
  }, 30_000);

  it("keeps dash list items visible from the start", async () => {
    const md = "# A\n\n- plain\n- list";
    const { container } = render(<SlideDeck slides={md} enableHashRouting={false} />);
    await waitFor(
      () => expect(container.querySelectorAll("[data-slot=slides-view] li")).toHaveLength(2),
      RENDER_WAIT,
    );
    expect(shownItems(container)).toEqual(["plain", "list"]);
  }, 30_000);
});
