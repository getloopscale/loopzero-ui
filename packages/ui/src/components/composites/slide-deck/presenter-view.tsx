"use client";

/**
 * `<SlideDeck.PresenterView>` — inline split-screen panel.
 *
 * Pragmatic v0.4 scope: renders an in-page panel (current slide + next slide +
 * speaker notes + timer) when `state.presenterMode === true`. The separate
 * window via `window.open` + `BroadcastChannel` is deferred to v0.5 (consumer
 * demand will trigger the upgrade — D6 of the plan is reduced to inline panel).
 *
 * Toggling presenter mode is dispatched via hotkey (n/N/p/P, see useDeckKeyboard).
 */
import { type FC, useEffect, useRef, useState } from "react";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useDeckContext } from "./context.js";
import { DeckSlide } from "./deck-slide.js";

export interface PresenterViewProps {
  className?: string;
}

function formatElapsed(ms: number): string {
  const s = Math.floor(ms / 1000);
  const mm = Math.floor(s / 60)
    .toString()
    .padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

export const PresenterView: FC<PresenterViewProps> = ({ className }) => {
  const t = useLabels();
  const { state, slides } = useDeckContext();
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  // Initialize the timer when presenter mode first opens; reset when closed.
  useEffect(() => {
    if (state.presenterMode) {
      if (startedAt.current === null) {
        startedAt.current = Date.now();
      }
      const interval = window.setInterval(() => {
        if (startedAt.current !== null) {
          setElapsed(Date.now() - startedAt.current);
        }
      }, 1000);
      return () => window.clearInterval(interval);
    }
    startedAt.current = null;
    setElapsed(0);
    return undefined;
  }, [state.presenterMode]);

  if (!state.presenterMode) return null;

  const current = slides[state.currentIndex];
  const next = slides[state.currentIndex + 1];
  const notes = current?.notes;

  return (
    <aside
      className={["loopzero-slide-deck-presenter", className].filter(Boolean).join(" ")}
      data-loopzero-slide-deck-presenter
      aria-label={t("slideDeck.presenterView")}
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))",
        gap: 16,
        padding: 16,
        background: "color-mix(in srgb, currentColor 6%, transparent)",
        borderRadius: 8,
      }}
    >
      <header
        style={{
          gridColumn: "1 / -1",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{t("slideDeck.presenterView")}</h3>
        <span
          role="timer"
          aria-label={t("slideDeck.elapsed")}
          style={{ fontVariantNumeric: "tabular-nums", fontSize: 14 }}
        >
          {formatElapsed(elapsed)}
        </span>
      </header>
      <section aria-label={t("slideDeck.currentPreview")}>
        <h4 style={{ margin: "0 0 8px", fontSize: 12, opacity: 0.7 }}>{t("slideDeck.current")}</h4>
        <div
          style={{
            aspectRatio: "16 / 9",
            overflow: "hidden",
            border: "1px solid rgba(127,127,127,0.3)",
            borderRadius: 6,
          }}
        >
          {current ? (
            <DeckSlide
              markdown={current.markdown}
              index={state.currentIndex}
              aria-label={t("slideDeck.currentSlide")}
            />
          ) : null}
        </div>
      </section>
      <section aria-label={t("slideDeck.nextPreview")}>
        <h4 style={{ margin: "0 0 8px", fontSize: 12, opacity: 0.7 }}>{t("slideDeck.upNext")}</h4>
        <div
          style={{
            aspectRatio: "16 / 9",
            overflow: "hidden",
            border: "1px solid rgba(127,127,127,0.3)",
            borderRadius: 6,
          }}
        >
          {next ? (
            <DeckSlide
              markdown={next.markdown}
              index={state.currentIndex + 1}
              aria-label={t("slideDeck.next")}
            />
          ) : (
            <div style={{ padding: 16, fontSize: 14, opacity: 0.7 }}>{t("slideDeck.end")}</div>
          )}
        </div>
      </section>
      {notes ? (
        <section
          aria-label={t("slideDeck.notes")}
          style={{
            gridColumn: "1 / -1",
            background: "color-mix(in srgb, currentColor 8%, transparent)",
            padding: 12,
            borderRadius: 6,
            fontSize: 14,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
          }}
        >
          <strong>{t("slideDeck.notesHeading")} </strong>
          {notes}
        </section>
      ) : null}
    </aside>
  );
};
