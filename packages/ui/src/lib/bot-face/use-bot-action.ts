import { useCallback, useEffect, useRef } from "react";
import { type AsyncAction, useAsyncAction } from "../use-async-action.js";
import { focusIsLost } from "./use-kept-focus.js";

/**
 * `useAsyncAction` for a button that is disabled while it waits. A browser takes the focus from a
 * disabled button, so it is given back when the action settles, unless the person moved on.
 */
export function useBotAction(): AsyncAction {
  const { run: start, ...action } = useAsyncAction();
  const { pending } = action;
  const from = useRef<Element | null>(null);
  const run = useCallback(
    (work: () => unknown) => {
      from.current ??= document.activeElement;
      return start(work);
    },
    [start],
  );
  useEffect(() => {
    if (pending) return;
    const origin = from.current;
    from.current = null;
    if (origin instanceof HTMLElement && origin.isConnected && focusIsLost()) origin.focus();
  }, [pending]);
  return { ...action, run };
}
