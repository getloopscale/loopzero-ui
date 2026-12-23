"use client";

import type { CSSProperties, SVGProps } from "react";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import {
  type BotFaceLook,
  type BotFaceMood,
  drawFace,
  hashText,
  viewBoxOf,
} from "../../../lib/bot-face/drawing.js";
import { FacePaths } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";

/** How far the eyes move toward the pointer, in units of the 64 by 64 box. */
const GAZE_REACH = 2.6;

export interface BotFaceProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "children"> {
  /** Shape, color, hair, headwear, eyes, finish and what it holds. `botFaceFor(handle)` gives a stable one to a bot without a picked face. */
  look: BotFaceLook;
  /** What the bot is doing. Default `idle`. */
  mood?: BotFaceMood;
  /** Width and height in pixels. Default 40. */
  size?: number;
  /** Draws the face without motion, for the small faces that repeat down a list. */
  still?: boolean;
  /** Turns the eyes toward the pointer. */
  followPointer?: boolean;
  /** Springs into a new look, for a preview beside a picker. */
  morph?: boolean;
  /** Sets the rhythm of blinks. Pass the bot's handle so faces side by side do not blink together. */
  seed?: string;
  /** Accessible name, such as "Scout is thinking". Without it the face is decorative. */
  label?: string;
}

/**
 * BotFace: the face of a bot, moved by what the bot is doing. It blinks and glances around while
 * idle, looks up while it thinks and raises its hand while it waits for an answer. Motion stops when
 * the system asks for reduced motion.
 */
const BotFace = forwardRef<SVGSVGElement, BotFaceProps>(
  (
    {
      look,
      mood = "idle",
      size = 40,
      still = false,
      followPointer = false,
      morph = false,
      seed,
      label,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const svg = useRef<SVGSVGElement>(null);
    const gaze = useRef<SVGGElement>(null);
    useImperativeHandle(ref, () => svg.current as SVGSVGElement, []);
    const tracking = followPointer && !still && mood !== "asleep";

    useEffect(() => {
      if (!tracking) return;
      // Read on every move: the person can ask for less motion while the page is open.
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      let frame = 0;
      const onMove = (event: PointerEvent) => {
        cancelAnimationFrame(frame);
        if (reduced?.matches) {
          if (gaze.current) gaze.current.style.transform = "";
          return;
        }
        frame = requestAnimationFrame(() => {
          // `morph` mounts new eyes with each look, so they are found when they are needed.
          const eyes = gaze.current;
          const box = svg.current?.getBoundingClientRect();
          if (!box || !eyes) return;
          const dx = event.clientX - (box.left + box.width / 2);
          const dy = event.clientY - (box.top + box.height / 2);
          const distance = Math.hypot(dx, dy) || 1;
          const reach = GAZE_REACH * Math.min(1, distance / 240);
          eyes.style.transform = `translate(${((dx / distance) * reach).toFixed(2)}px, ${((dy / distance) * reach).toFixed(2)}px)`;
        });
      };
      window.addEventListener("pointermove", onMove);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        if (gaze.current) gaze.current.style.transform = "";
      };
    }, [tracking]);

    const { box, head, hair, headwear, eyewear, eyes, mouth, item, clearance, fill, line } =
      drawFace(look, mood, size);
    const drawn = [
      look.shape,
      fill,
      look.eyes,
      look.item,
      look.finish,
      look.hair,
      look.hairColor,
      look.headwear,
    ].join();
    const rhythm = hashText(seed ?? `${look.shape}-${look.color}`);
    return (
      // biome-ignore lint/a11y/noSvgWithoutTitle: named by `aria-label` when `label` is given, hidden otherwise
      <svg
        data-slot="bot-face"
        data-mood={mood}
        data-still={still || undefined}
        ref={svg}
        viewBox={viewBoxOf(box)}
        width={size}
        height={size}
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
        className={cn("loopzero-bot-face shrink-0 overflow-visible", className)}
        style={
          {
            "--loopzero-bot-face-blink": `${3.8 + (rhythm % 25) / 10}s`,
            "--loopzero-bot-face-offset": `-${(rhythm % 40) / 10}s`,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        <g key={morph ? drawn : "head"} data-part={morph ? "morph" : undefined}>
          <g data-part="body">
            <FacePaths paths={head} />
            {hair.length > 0 ? (
              <g data-part="hair">
                <FacePaths paths={hair} />
              </g>
            ) : null}
            <FacePaths paths={headwear} />
            <g ref={gaze} data-part="gaze">
              <g data-part="look">
                <FacePaths paths={eyewear} />
                <g data-part="eyes">
                  <FacePaths paths={eyes} />
                </g>
                <FacePaths paths={mouth} />
              </g>
            </g>
            <FacePaths paths={item} />
          </g>
        </g>
        {mood === "thinking" && !still ? (
          <g data-part="dots" fill={fill} transform={clearance?.aside}>
            <circle cx={46} cy={-2} r={2.6} />
            <circle cx={54} cy={-4} r={2.6} />
            <circle cx={62} cy={-6} r={2.6} />
          </g>
        ) : null}
        {mood === "waiting" ? (
          <g transform={clearance?.hand}>
            <g data-part="hand">
              <path d="M61 36V18" stroke={fill} strokeWidth={7} strokeLinecap="round" />
              <path d="M61 36V29" stroke={line} strokeWidth={3} strokeLinecap="round" />
            </g>
          </g>
        ) : null}
        {mood === "asleep" && !still ? (
          <g transform={clearance?.aside}>
            <path
              data-part="sleep"
              d="M50 -2h7l-7 8h7"
              fill="none"
              stroke={fill}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : null}
      </svg>
    );
  },
);
BotFace.displayName = "BotFace";

export { BotFace };
