"use client";

/**
 * `<SlideDeck.ProgressBar>` — horizontal HTML5 progress element.
 */
import type { FC } from "react";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useDeckContext } from "./context.js";

export interface ProgressBarProps {
  className?: string;
}

export const ProgressBar: FC<ProgressBarProps> = ({ className }) => {
  const t = useLabels();
  const { state } = useDeckContext();
  // Edge case: totalSlides=0 → 0% safely.
  const value = state.totalSlides === 0 ? 0 : state.currentIndex + 1;
  const max = Math.max(1, state.totalSlides);
  return (
    <progress
      data-slot="progress-bar"
      className={["loopzero-slide-deck-progress", className].filter(Boolean).join(" ")}
      data-loopzero-slide-deck-progress
      value={value}
      max={max}
      // The browser draws this element, and its own green is not a color of any theme.
      style={{ accentColor: "var(--primary, currentColor)" }}
      aria-label={t("slideDeck.progress")}
    />
  );
};
