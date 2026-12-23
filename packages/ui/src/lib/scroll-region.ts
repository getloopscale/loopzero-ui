/**
 * Props of a box that scrolls. The keyboard can only scroll what it can focus, and a focus stop
 * needs a name: pass it, or put `aria-labelledby` beside these props. Kept in one place because the linter's rule against `tabIndex` on a static
 * element does not know this case, which axe requires (`scrollable-region-focusable`).
 */
export function scrollRegion(name?: string) {
  return { role: "region", tabIndex: 0, "aria-label": name } as const;
}

/**
 * Focus mark of a scrolling box. An outline, because the tinted rows inside would paint over an
 * inset ring, and drawn inwards, because the card around it clips what is outside.
 */
export const SCROLL_REGION_FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring";
