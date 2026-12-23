/**
 * Public surface of `loopzero-ui/slide-deck`. Subpath-isolated composite engine.
 */

export {
  DeckContext,
  type DeckContextValue,
  useDeckContext,
} from "./context.js";
export { Controls } from "./controls.js";
export { countFragmentsInMarkdown } from "./fragments.js";
export { extractNotes } from "./notes.js";
export { PresenterView } from "./presenter-view.js";
export {
  injectPrintStyles,
  printDeck,
  removePrintStyles,
} from "./print-styles.js";
export { ProgressBar } from "./progress-bar.js";
export {
  type SlideDeckInput,
  type SlideDeckSlide,
  type SlideDeckTransition,
  slideDeckInput,
  slideDeckSlide,
  slideDeckTransition,
} from "./schema.js";
export type { SlideDeckProps } from "./slide-deck.js";
export { SlideDeck } from "./slide-deck.js";
export { SlideNumber } from "./slide-number.js";
export { splitDeck } from "./split-deck.js";
export { Thumbnails } from "./thumbnails.js";
export {
  formatHash,
  readHashIndex,
  readInitialHash,
  useDeckHashRouting,
} from "./use-deck-hash-routing.js";
export { useDeckKeyboard } from "./use-deck-keyboard.js";
export {
  type DeckAction,
  type DeckState,
  deckReducer,
  useDeckState,
} from "./use-deck-state.js";
export { useDeckSwipe } from "./use-deck-swipe.js";
export { useFullscreen } from "./use-fullscreen.js";
