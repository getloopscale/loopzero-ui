"use client";

import type { FC } from "react";
/**
 * `<SlideDeck.ProgressBar>` — horizontal HTML5 progress element.
 */
import { cn } from "../../../lib/cn.js";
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
      // The browser's own bar is green on gray in every theme, so each engine's parts get a color here.
      className={cn(
        "loopzero-slide-deck-progress bg-muted h-1 appearance-none overflow-hidden rounded-full border-0",
        "[&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary",
        className,
      )}
      data-loopzero-slide-deck-progress
      value={value}
      max={max}
      aria-label={t("slideDeck.progress")}
    />
  );
};
