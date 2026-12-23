"use client";

/**
 * `<SlideDeck.Controls>` — prev/next buttons + slide indicator ("3 / 12").
 */
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { FC } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { CHROME_BUTTON } from "./chrome-button.js";
import { useDeckContext } from "./context.js";

export interface ControlsProps {
  className?: string;
}

export const Controls: FC<ControlsProps> = ({ className }) => {
  const t = useLabels();
  const { state, dispatch } = useDeckContext();
  const atStart = state.currentIndex <= 0;
  const atEnd = state.currentIndex >= state.totalSlides - 1;
  return (
    <div
      data-slot="controls"
      className={["loopzero-slide-deck-controls", className].filter(Boolean).join(" ")}
      data-loopzero-slide-deck-controls
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <button
        type="button"
        aria-label={t("slideDeck.previous")}
        disabled={atStart}
        onClick={() => dispatch({ type: "PREV_SLIDE" })}
        className={cn("loopzero-slide-deck-controls-prev", CHROME_BUTTON)}
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="loopzero-slide-deck-controls-indicator"
        style={{ fontVariantNumeric: "tabular-nums", minWidth: 64, textAlign: "center" }}
      >
        {state.totalSlides === 0 ? "0 / 0" : `${state.currentIndex + 1} / ${state.totalSlides}`}
      </span>
      <button
        type="button"
        aria-label={t("slideDeck.next")}
        disabled={atEnd}
        onClick={() => dispatch({ type: "NEXT_SLIDE" })}
        className={cn("loopzero-slide-deck-controls-next", CHROME_BUTTON)}
      >
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
};
