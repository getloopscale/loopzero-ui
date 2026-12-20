import { act, cleanup, render, waitFor } from "@testing-library/react";
import { useLayoutEffect, useRef } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { useDeckContext } from "./context.js";
import type { SlideDeckSlide } from "./schema.js";
import { SlideDeck } from "./slide-deck.js";

const threeSlides = "# A\n\n---\n\n# B\n\n---\n\n# C";

function setHash(hash: string): void {
  window.history.replaceState(null, "", `/${hash}`);
}

function status(container: ParentNode): string | null | undefined {
  return container.querySelector('[role="status"]')?.textContent;
}

// Unmount first: a deck still mounted can run a pending effect that writes its hash back.
afterEach(() => {
  cleanup();
  setHash("");
});

describe("<SlideDeck> starting slide of a Markdown deck", () => {
  it("opens the slide the hash names and leaves the hash as it was", async () => {
    setHash("#/2");
    const { container } = render(<SlideDeck slides={threeSlides} />);
    await waitFor(() => expect(status(container)).toBe("Slide 2 of 3"));
    expect(window.location.hash).toBe("#/2");
  });

  it("opens initialIndex when the hash is empty and writes it to the hash", async () => {
    const { container } = render(<SlideDeck slides={threeSlides} initialIndex={2} />);
    await waitFor(() => expect(status(container)).toBe("Slide 3 of 3"));
    await waitFor(() => expect(window.location.hash).toBe("#/3"));
  });
});

describe("<SlideDeck> hydration", () => {
  it("hydrates a server-rendered array deck opened at #/2 without a mismatch", async () => {
    const slides: SlideDeckSlide[] = [{ markdown: "# A" }, { markdown: "# B" }];
    const deck = <SlideDeck slides={slides} />;
    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = renderToString(deck);
    const serverRoot = container.firstChild;
    setHash("#/2");

    const recoverable: unknown[] = [];
    const root = await act(async () =>
      hydrateRoot(container, deck, { onRecoverableError: (error) => recoverable.push(error) }),
    );
    await waitFor(() => expect(status(container)).toBe("Slide 2 of 2"));
    expect(recoverable).toEqual([]);
    expect(container.firstChild).toBe(serverRoot);
    act(() => root.unmount());
    container.remove();
  });
});

/** Presses Next once, in the same commit that first gives the deck its slides. */
function PressNextOnFirstSlides(): null {
  const { slides } = useDeckContext();
  const pressed = useRef(false);
  useLayoutEffect(() => {
    if (pressed.current || slides.length === 0) return;
    pressed.current = true;
    // A native event: `fireEvent` wraps in `act`, which React refuses inside a commit.
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
  }, [slides.length]);
  return null;
}

describe("<SlideDeck> a key pressed as the slides appear", () => {
  it("moves to the next slide when Next arrives in the commit that shows the parsed slides", async () => {
    // A press between the commit that shows the parsed slides and the effects after it. The deck
    // learned its slide count in one of those effects, so NEXT_SLIDE ran against zero slides and
    // was dropped. A loaded machine widened that window until the fragments test pressed into it
    // (getloopscale/loopzero-ui#44). A layout effect lands the press there on every run.
    const { container } = render(
      <SlideDeck slides={threeSlides} enableHashRouting={false}>
        <PressNextOnFirstSlides />
      </SlideDeck>,
    );
    await waitFor(() => expect(status(container)).toBe("Slide 2 of 3"));
  });
});
