"use client";

import {
  type FC,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
/**
 * `<SlideDeck>` — composite engine orchestrating N `<Slide>` primitives.
 *
 * Subpath-isolated at `loopzero-ui/slide-deck` (ADR D1). Imports `<Slide>` via
 * the public package path so consumer's installed peer-deps are reused.
 *
 * Two render modes:
 *   - DEFAULT layout: no children → renders canonical chrome (Slides + Controls
 *     + ProgressBar + SlideNumber + PresenterView + buttons).
 *   - HEADLESS: children provided → consumer composes own layout from
 *     `<SlideDeck.X>` sub-components and a shared DeckContext.
 *
 * SSR-safe: parses markdown only inside `useEffect`. The first render uses
 * `initialIndex` on the server and the client alike; the hash is read after mount,
 * once the slides exist, so hydration matches (D17). Reducer clamps
 * `currentIndex` whenever `slides.length` changes (EC-4 reconciliation).
 */
import { Slide, type SlidePlugin, type SlideProps } from "../../primitives/slide/index.js";
import { DeckContext, type DeckContextValue, useDeckContext } from "./context.js";
import { Controls } from "./controls.js";
import { DeckSlide } from "./deck-slide.js";
import { applyFragmentVisibility, fragmentItemPositions } from "./fragments.js";
import { PresenterView } from "./presenter-view.js";
import { printDeck } from "./print-styles.js";
import { ProgressBar } from "./progress-bar.js";
import type { SlideDeckInput, SlideDeckSlide, SlideDeckTransition } from "./schema.js";
import { SlideNumber } from "./slide-number.js";
import { splitDeck } from "./split-deck.js";
import { Thumbnails } from "./thumbnails.js";
import { readInitialHash, useDeckHashRouting } from "./use-deck-hash-routing.js";
import { useDeckKeyboard } from "./use-deck-keyboard.js";
import { useDeckState } from "./use-deck-state.js";
import { useDeckSwipe } from "./use-deck-swipe.js";
import { useFullscreen } from "./use-fullscreen.js";

import "./transitions.css";

export interface SlideDeckProps {
  /** Markdown string (auto-split) or pre-parsed slide array. */
  slides: SlideDeckInput;
  /** Initial slide index (0-based). Default 0. */
  initialIndex?: number;
  /** Transition preset. Default "fade". */
  transition?: SlideDeckTransition;
  /** Enable keyboard navigation. Default true. */
  enableKeyboard?: boolean;
  /** Enable touch/pointer swipe navigation. Default true. */
  enableTouch?: boolean;
  /** Enable hash routing (#/N). Default true. */
  enableHashRouting?: boolean;
  /** Optional unique deck id. Without one the deck uses React's `useId()`, which is not a UUID. */
  deckId?: string;
  /** Called after each navigation. */
  onIndexChange?: (index: number, slide: SlideDeckSlide | undefined) => void;
  /** Headless mode: render custom chrome using `<SlideDeck.X>` sub-components. */
  children?: ReactNode;
  /** Outer className for the deck root. */
  className?: string;
  /** Accessible label for the deck region. Defaults to "Slide deck". */
  "aria-label"?: string;
  /**
   * Rich-content plugins relayed to every inner `<Slide>` (D15 / RFC 0004).
   * Pass MEMOIZED arrays to avoid re-parses on every render.
   */
  plugins?: SlidePlugin[];
  /**
   * Markdown component overrides relayed to every inner `<Slide>` (B-286).
   *
   * The primitive treats this map as a REPLACEMENT and never as a merge, so a consumer supplying
   * `{ a: MyLink }` also gives up this package's own `img` renderer and the `loading="lazy"`,
   * `decoding="async"` and `alt` normalisation it applies. Supplying nothing keeps all of them.
   *
   * Pass MEMOIZED maps to avoid re-parses on every render.
   */
  components?: SlideProps["components"];
}

function generateDeckId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `deck-${Math.random().toString(36).slice(2, 10)}`;
}

const SlideDeckBase: FC<SlideDeckProps> = ({
  slides: slidesInput,
  initialIndex = 0,
  transition = "fade",
  enableKeyboard = true,
  enableTouch = true,
  enableHashRouting = true,
  deckId: deckIdProp,
  onIndexChange,
  children,
  className,
  "aria-label": ariaLabel = "Slide deck",
  plugins,
  components,
}) => {
  const generatedId = useId();
  const deckId = deckIdProp ?? generatedId ?? generateDeckId();
  const rootRef = useRef<HTMLDivElement>(null);

  const [parsedSlides, setParsedSlides] = useState<SlideDeckSlide[]>(() => {
    return Array.isArray(slidesInput) ? slidesInput : [];
  });

  // No hash here: the server cannot read it, so reading it during the first render would
  // make the client's first render differ from the server HTML.
  const [state, dispatch] = useDeckState({
    initialIndex,
    totalSlides: parsedSlides.length,
  });

  // Whether the starting slide (hash or `initialIndex`) has been applied. Until it is, the
  // deck must not write its index to the hash, or it would replace the slide the URL asked for.
  const [positioned, setPositioned] = useState(false);

  // Read by `applySlides` when slides arrive, without making a new prop re-run the parse.
  const startRef = useRef({ initialIndex, enableHashRouting });
  startRef.current = { initialIndex, enableHashRouting };
  const previousLengthRef = useRef(0);

  // The slides, the reducer's count (EC-4) and the starting slide change in ONE update. The
  // count and the start used to follow in an effect, so a key pressed after the slides rendered
  // and before that effect ran either navigated a deck of zero slides or was undone by the
  // jump to the start (#44).
  const applySlides = useCallback(
    (next: SlideDeckSlide[]) => {
      setParsedSlides(next);
      dispatch({ type: "UPDATE_TOTAL_SLIDES", total: next.length });
      // First non-empty slides: honour the hash, else `initialIndex`, which was clamped to 0
      // during the initial mount when the deck had no slides yet.
      const firstSlides = previousLengthRef.current === 0 && next.length > 0;
      previousLengthRef.current = next.length;
      if (!firstSlides) return;
      let target = startRef.current.initialIndex;
      if (startRef.current.enableHashRouting) {
        const hashIdx = readInitialHash();
        if (typeof hashIdx === "number") target = hashIdx;
      }
      dispatch({ type: "JUMP_TO", index: target });
      setPositioned(true);
    },
    [dispatch],
  );

  // Async parse when string markdown is passed. Re-run when prop changes.
  useEffect(() => {
    if (Array.isArray(slidesInput)) {
      applySlides(slidesInput);
      return;
    }
    let cancelled = false;
    splitDeck(slidesInput).then(
      (result) => {
        if (!cancelled) applySlides(result);
      },
      () => {
        if (!cancelled) applySlides([]);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [slidesInput, applySlides]);

  // Update totalFragmentsInCurrent when slide content changes.
  useEffect(() => {
    const current = parsedSlides[state.currentIndex];
    const count = current ? fragmentItemPositions(current.markdown).length : 0;
    dispatch({ type: "UPDATE_TOTAL_FRAGMENTS", total: count });
  }, [parsedSlides, state.currentIndex, dispatch]);

  const fullscreen = useFullscreen(rootRef);

  // Sync state.fullscreen with browser API. When user presses Esc on native UI.
  useEffect(() => {
    dispatch({ type: "SET_FULLSCREEN", value: fullscreen.isFullscreen });
  }, [fullscreen.isFullscreen, dispatch]);

  // EC-3 / D16: transition timeout fallback so rapid nav doesn't leave state stuck.
  useEffect(() => {
    if (state.transitionDirection === "none") return;
    const t = setTimeout(() => dispatch({ type: "TRANSITION_END" }), 300);
    return () => clearTimeout(t);
  }, [state.transitionDirection, dispatch]);

  const onPrint = useCallback(() => {
    printDeck();
  }, []);

  useDeckKeyboard(dispatch, {
    enabled: enableKeyboard,
    totalSlides: parsedSlides.length,
    onToggleFullscreen: fullscreen.toggle,
    onPrint,
  });

  useDeckSwipe(rootRef, dispatch, { enabled: enableTouch });

  useDeckHashRouting(dispatch, {
    enabled: enableHashRouting && positioned,
    totalSlides: parsedSlides.length,
    currentIndex: state.currentIndex,
  });

  // Fire onIndexChange callback when currentIndex changes.
  const lastIndexRef = useRef(state.currentIndex);
  useEffect(() => {
    if (lastIndexRef.current !== state.currentIndex) {
      lastIndexRef.current = state.currentIndex;
      onIndexChange?.(state.currentIndex, parsedSlides[state.currentIndex]);
    }
  }, [state.currentIndex, parsedSlides, onIndexChange]);

  const contextValue: DeckContextValue = useMemo(
    () => ({
      state,
      dispatch,
      slides: parsedSlides,
      transition,
      deckId,
      plugins,
      components,
      toggleFullscreen: fullscreen.toggle,
      print: onPrint,
    }),
    [
      state,
      dispatch,
      parsedSlides,
      transition,
      deckId,
      plugins,
      components,
      fullscreen.toggle,
      onPrint,
    ],
  );

  return (
    <DeckContext.Provider data-slot="slide-deck-base" value={contextValue}>
      <div
        ref={rootRef}
        aria-roledescription="slide deck"
        aria-label={ariaLabel}
        data-loopzero-slide-deck
        data-loopzero-slide-deck-fullscreen={state.fullscreen ? "true" : undefined}
        className={["loopzero-slide-deck", className].filter(Boolean).join(" ")}
        style={{ position: "relative", width: "100%", height: "100%" }}
      >
        {/* Live region for screen readers announcing slide changes. */}
        {/* biome-ignore lint/a11y/useSemanticElements: ARIA live region needs explicit role for screen reader announcement; no native HTML equivalent for status updates from non-form, non-output content. */}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            padding: 0,
            margin: -1,
            overflow: "hidden",
            clip: "rect(0,0,0,0)",
            whiteSpace: "nowrap",
            border: 0,
          }}
        >
          {parsedSlides.length > 0
            ? `Slide ${state.currentIndex + 1} of ${parsedSlides.length}`
            : "Empty deck"}
        </div>
        {children ?? <DefaultDeckLayout />}
        {/* Hidden print container — visible only during @media print. */}
        <PrintContainer slides={parsedSlides} plugins={plugins} components={components} />
      </div>
    </DeckContext.Provider>
  );
};

const SlidesView: FC<{ className?: string }> = ({ className }) => {
  const { state, slides, transition } = useDeckContext();
  const current = slides[state.currentIndex];
  const frameRef = useRef<HTMLDivElement>(null);
  const fragmentPositions = useMemo(
    () => (current ? fragmentItemPositions(current.markdown) : []),
    [current],
  );

  // The slide renders its Markdown after a parse, so the list items appear later than this
  // effect. The observer applies the visibility again whenever they do.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || fragmentPositions.length === 0) return;
    const apply = (): void =>
      applyFragmentVisibility(frame, fragmentPositions, state.currentFragment);
    apply();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(apply);
    observer.observe(frame, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [fragmentPositions, state.currentFragment]);

  return (
    <div
      ref={frameRef}
      data-slot="slides-view"
      className={["loopzero-slide-deck-slide-frame", className].filter(Boolean).join(" ")}
      data-loopzero-slide-deck-transition={transition}
      data-loopzero-slide-deck-direction={state.transitionDirection}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
      }}
    >
      {current ? (
        <div
          key={state.currentIndex}
          data-loopzero-slide-deck-slide-state="incoming"
          style={{ position: "absolute", inset: 0 }}
        >
          <DeckSlide markdown={current.markdown} aria-label={`Slide ${state.currentIndex + 1}`} />
        </div>
      ) : (
        <div
          data-loopzero-slide-deck-empty
          style={{
            display: "grid",
            placeItems: "center",
            height: "100%",
            opacity: 0.6,
            fontSize: 14,
          }}
        >
          Empty deck
        </div>
      )}
    </div>
  );
};

const PresenterButton: FC<{ className?: string }> = ({ className }) => {
  const { state, dispatch } = useDeckContext();
  return (
    <button
      data-slot="presenter-button"
      type="button"
      onClick={() => dispatch({ type: "TOGGLE_PRESENTER" })}
      aria-pressed={state.presenterMode}
      aria-label={state.presenterMode ? "Close presenter view" : "Open presenter view"}
      className={["loopzero-slide-deck-presenter-button", className].filter(Boolean).join(" ")}
    >
      {state.presenterMode ? "Close presenter" : "Presenter"}
    </button>
  );
};

const FullscreenButton: FC<{ className?: string }> = ({ className }) => {
  const { state, toggleFullscreen } = useDeckContext();
  return (
    <button
      data-slot="fullscreen-button"
      type="button"
      onClick={() => void toggleFullscreen()}
      aria-pressed={state.fullscreen}
      aria-label={state.fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      className={["loopzero-slide-deck-fullscreen-button", className].filter(Boolean).join(" ")}
    >
      {state.fullscreen ? "Exit fullscreen" : "Fullscreen"}
    </button>
  );
};

const PrintButton: FC<{ className?: string }> = ({ className }) => {
  const { print } = useDeckContext();
  return (
    <button
      data-slot="print-button"
      type="button"
      onClick={() => print()}
      aria-label="Print or save deck as PDF"
      className={["loopzero-slide-deck-print-button", className].filter(Boolean).join(" ")}
    >
      Print
    </button>
  );
};

const PrintContainer: FC<{
  slides: SlideDeckSlide[];
  plugins?: SlidePlugin[];
  /** Drilled rather than read from the context: this component never calls `useDeckContext()`. */
  components?: SlideProps["components"];
}> = ({ slides, plugins, components }) => {
  return (
    <div
      data-slot="print-container"
      className="loopzero-slide-deck-print-container"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        visibility: "hidden",
      }}
    >
      {slides.map((slide, index) => (
        <div
          key={`print-${slide.id ?? index}`}
          className="loopzero-slide-deck-print-slide"
          style={{ width: 1280, height: 720 }}
        >
          <Slide
            markdown={slide.markdown}
            plugins={plugins}
            components={components}
            aria-label={`Print slide ${index + 1}`}
          />
        </div>
      ))}
    </div>
  );
};

const DefaultDeckLayout: FC = () => {
  return (
    <div
      data-slot="default-deck-layout"
      className="loopzero-slide-deck-default-layout"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gridTemplateRows: "1fr auto",
        gap: 8,
        height: "100%",
      }}
    >
      <SlidesView />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "4px 8px",
          flexWrap: "wrap",
        }}
      >
        <Controls />
        <ProgressBar />
        <div style={{ display: "flex", gap: 4 }}>
          <PresenterButton />
          <FullscreenButton />
          <PrintButton />
        </div>
      </div>
      <SlideNumber />
      <PresenterView />
    </div>
  );
};

type SlideDeckComponent = FC<SlideDeckProps> & {
  Slides: FC<{ className?: string }>;
  Controls: typeof Controls;
  ProgressBar: typeof ProgressBar;
  SlideNumber: typeof SlideNumber;
  Thumbnails: typeof Thumbnails;
  PresenterView: typeof PresenterView;
  PresenterButton: FC<{ className?: string }>;
  FullscreenButton: FC<{ className?: string }>;
  PrintButton: FC<{ className?: string }>;
};

const SlideDeck = SlideDeckBase as SlideDeckComponent;
SlideDeck.Slides = SlidesView;
SlideDeck.Controls = Controls;
SlideDeck.ProgressBar = ProgressBar;
SlideDeck.SlideNumber = SlideNumber;
SlideDeck.Thumbnails = Thumbnails;
SlideDeck.PresenterView = PresenterView;
SlideDeck.PresenterButton = PresenterButton;
SlideDeck.FullscreenButton = FullscreenButton;
SlideDeck.PrintButton = PrintButton;

export { SlideDeck };
