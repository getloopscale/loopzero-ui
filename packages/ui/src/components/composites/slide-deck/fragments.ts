/**
 * Progressive fragments detector (ADR D12).
 *
 * Marpit convention: lists with `*` (asterisco) marker — instead of `-` or `+`
 * — become fragment-revealed lists. Each item is a step.
 *
 * Implementation: regex pre-pass on raw markdown counts top-of-line `* ` markers.
 * Decision (EC-9): mixed `*` and `-` in the same list is rare; we count ONLY
 * `* ` items as fragments. Plain `- item` lists remain non-fragmented.
 *
 * The rendered slide keeps no trace of the marker, so `fragmentItemPositions` reads the
 * source to say which `<li>`, in document order, comes from a `*` item. `<SlideDeck.Slides>`
 * hides those items until the deck's `currentFragment` reaches them.
 */

const LIST_ITEM_RE = /^\s*(?:>\s*)*([*+-]|\d{1,9}[.)])\s+\S/;
const THEMATIC_BREAK_RE = /^\s{0,3}([*_-])(?:\s*\1){2,}\s*$/;
const FENCE_RE = /^\s*(```|~~~)/;

/** The marker of every list item line, in source order, skipping fenced code and `* * *` rules. */
function listItemMarkers(markdown: string): string[] {
  const markers: string[] = [];
  let fence: string | undefined;
  for (const line of markdown.split("\n")) {
    const fenceMatch = line.match(FENCE_RE);
    if (fenceMatch) {
      const token = fenceMatch[1] as string;
      if (fence === undefined) fence = token;
      else if (fence === token) fence = undefined;
      continue;
    }
    if (fence !== undefined || THEMATIC_BREAK_RE.test(line)) continue;
    const item = line.match(LIST_ITEM_RE);
    if (item) markers.push(item[1] as string);
  }
  return markers;
}

/**
 * Position of each fragment item among all the slide's list items, in document order.
 * `[0, 2]` means the first and third `<li>` of the rendered slide are fragments.
 */
export function fragmentItemPositions(markdown: string): number[] {
  if (!markdown) return [];
  const positions: number[] = [];
  listItemMarkers(markdown).forEach((marker, index) => {
    if (marker === "*") positions.push(index);
  });
  return positions;
}

/**
 * Count fragment markers in raw markdown.
 *
 * Detects only `*` at start of a line followed by space + non-whitespace.
 * Avoids matching `**bold**`, `*italic*`, or `_ * _` patterns.
 */
export function countFragmentsInMarkdown(markdown: string): number {
  return fragmentItemPositions(markdown).length;
}

/**
 * Hide the fragment items the deck has not reached yet. `revealed` is the deck's
 * `currentFragment`: that many fragment items show, the rest keep their space but stay
 * invisible, which also hides them from assistive technology.
 */
export function applyFragmentVisibility(
  root: ParentNode,
  positions: readonly number[],
  revealed: number,
): void {
  const items = root.querySelectorAll<HTMLElement>("li");
  positions.forEach((position, fragmentIndex) => {
    const item = items[position];
    if (!item) return;
    const hidden = fragmentIndex >= revealed;
    item.setAttribute("data-loopzero-slide-deck-fragment", hidden ? "hidden" : "visible");
    item.style.visibility = hidden ? "hidden" : "";
  });
}
