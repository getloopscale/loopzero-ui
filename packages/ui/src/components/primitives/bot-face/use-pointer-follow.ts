import { type RefObject, useCallback, useEffect, useState } from "react";

export type FollowPointer = boolean | "hover";

/** From this many face widths away, the head is turned all the way. */
const FULL_TURN_AT = 1.5;
/** How much of the way to the pointer the head covers in a 60 Hz frame. */
const CATCH_UP = 0.18;
const FRAME = 1000 / 60;
const RESTING = 0.004;

/**
 * Eases a face toward the pointer and back to rest. It writes `--loopzero-bot-face-x` and `-y`, from
 * -1 to 1, and the stylesheet moves the head a little, the eyes more and the hair last. No frame runs
 * once the face has arrived.
 */
export function usePointerFollow(svg: RefObject<SVGSVGElement | null>, follow: FollowPointer) {
  const [hovered, setHovered] = useState(false);
  const tracking = follow === true || (follow === "hover" && hovered);
  const onPointerEnter = useCallback(() => setHovered(true), []);

  useEffect(() => {
    const face = svg.current;
    if (!tracking || !face) return;
    // Read on every move: the person can ask for less motion while the page is open.
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const now = { x: 0, y: 0 };
    let goal = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;
    let leaving = false;

    const place = () => {
      face.style.setProperty("--loopzero-bot-face-x", now.x.toFixed(3));
      face.style.setProperty("--loopzero-bot-face-y", now.y.toFixed(3));
    };
    const step = (time: number) => {
      const elapsed = last ? Math.min(time - last, 64) : FRAME;
      last = time;
      const share = 1 - (1 - CATCH_UP) ** (elapsed / FRAME);
      now.x += (goal.x - now.x) * share;
      now.y += (goal.y - now.y) * share;
      const arrived = Math.hypot(goal.x - now.x, goal.y - now.y) < RESTING;
      if (arrived) Object.assign(now, goal);
      place();
      frame = arrived ? 0 : requestAnimationFrame(step);
      if (arrived) {
        last = 0;
        if (leaving) setHovered(false);
      }
    };
    const turnTo = (next: { x: number; y: number }) => {
      goal = next;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const rest = () => turnTo({ x: 0, y: 0 });
    const onMove = (event: PointerEvent) => {
      if (reduced?.matches) return rest();
      const box = face.getBoundingClientRect();
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;
      leaving = follow === "hover" && !inside;
      if (leaving) return rest();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);
      // Over the face the turn is complete at its edge, so a small move already shows.
      const full = follow === "hover" ? box.width / 2 : box.width * FULL_TURN_AT;
      const turn = Math.min(1, distance / (full || 1)) / (distance || 1);
      turnTo({ x: dx * turn, y: dy * turn });
    };
    // A pointer that leaves the window, or a finger that is lifted, has nowhere to be followed to.
    const onLeave = () => {
      leaving = follow === "hover";
      rest();
    };
    const root = document.documentElement;
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointercancel", onLeave);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointercancel", onLeave);
      root.removeEventListener("pointerleave", onLeave);
      face.style.removeProperty("--loopzero-bot-face-x");
      face.style.removeProperty("--loopzero-bot-face-y");
    };
  }, [svg, follow, tracking]);

  return { tracking, onPointerEnter: follow === "hover" ? onPointerEnter : undefined };
}
