"use client";

import { forwardRef, type HTMLAttributes, type Ref } from "react";
import type { MessageKey } from "./i18n.js";
import { useLabels } from "./use-labels.js";

export interface LabelledProps extends HTMLAttributes<HTMLElement> {
  as: "nav" | "div" | "ul";
  /** Built-in name, used when neither `aria-label` nor `aria-labelledby` is given. */
  labelId: MessageKey;
}

/** An element named by a built-in word, for the components that must not call a hook themselves. */
export const Labelled = forwardRef<HTMLElement, LabelledProps>(
  ({ as, labelId, "aria-label": label, ...props }, ref) => {
    const t = useLabels();
    // One type for the three tags, which differ in nothing this component touches.
    const Tag = as as "div";
    return (
      <Tag
        ref={ref as Ref<HTMLDivElement>}
        aria-label={label ?? (props["aria-labelledby"] ? undefined : t(labelId))}
        {...props}
      />
    );
  },
);
Labelled.displayName = "Labelled";
