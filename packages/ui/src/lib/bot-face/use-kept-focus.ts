import { useEffect, useRef } from "react";

export const focusIsLost = () =>
  !document.activeElement || document.activeElement === document.body;

/**
 * Keeps the focus near a button that its own action takes off the page. Call `watch` when the
 * action starts. Once `gone` is true and the focus has nowhere to be, it moves to the element of
 * the returned ref, which needs `tabIndex={-1}`.
 *
 * The return type is inferred: React 18 and 19 type a ref in ways one annotation cannot satisfy.
 */
export function useKeptFocus<T extends HTMLElement>(gone: boolean) {
  const target = useRef<T>(null);
  const expected = useRef(false);
  useEffect(() => {
    if (!gone || !expected.current) return;
    expected.current = false;
    if (focusIsLost()) target.current?.focus();
  }, [gone]);
  return { target, watch: () => (expected.current = true) };
}

/** The same for a row that removes itself from a list. `removing` takes the id of that row. */
export function useFocusAfterRemoval(ids: readonly string[]) {
  const root = useRef<HTMLDivElement>(null);
  const removed = useRef<string>(undefined);
  useEffect(() => {
    if (removed.current === undefined || ids.includes(removed.current)) return;
    removed.current = undefined;
    if (focusIsLost()) root.current?.focus();
  });
  return {
    root,
    removing: (id: string) => {
      removed.current = id;
    },
  };
}
