"use client";

/**
 * DeckContext — internal Context shared between `<SlideDeck>` and its
 * dot-namespace sub-components (`<SlideDeck.Controls>`, etc.). ADR D14.
 */
import { createContext, type Dispatch, useContext } from "react";
import type { SlidePlugin, SlideProps } from "../../primitives/slide/index.js";
import type { SlideDeckSlide, SlideDeckTransition } from "./schema.js";
import type { DeckAction, DeckState } from "./use-deck-state.js";

export interface DeckContextValue {
  state: DeckState;
  dispatch: Dispatch<DeckAction>;
  slides: SlideDeckSlide[];
  /** True while a deck given as Markdown is being split into slides. */
  loading?: boolean;
  transition: SlideDeckTransition;
  deckId: string;
  /**
   * Rich-content plugins passed to every `<Slide>`. Pass a memoized array, or every render parses
   * the slides again.
   */
  plugins?: SlidePlugin[];
  /**
   * Markdown component overrides passed to every `<Slide>`. The map replaces the default one and
   * is never merged with it: with `{ a: MyLink }`, images also lose the package's own `img`
   * renderer and its `loading="lazy"`, `decoding="async"` and `alt` handling. Pass a memoized map,
   * or every render parses the slides again.
   */
  components?: SlideProps["components"];
  /** Toggle browser fullscreen on the deck root. Safe to call when unsupported. */
  toggleFullscreen: () => void | Promise<void>;
  /** Trigger native print dialog with deck-specific @page CSS. */
  print: () => void;
}

export const DeckContext = createContext<DeckContextValue | null>(null);

export function useDeckContext(): DeckContextValue {
  const ctx = useContext(DeckContext);
  if (!ctx) {
    throw new Error(
      "SlideDeck sub-components must be used inside <SlideDeck>. " +
        "Wrap them in <SlideDeck slides={...}>.",
    );
  }
  return ctx;
}
