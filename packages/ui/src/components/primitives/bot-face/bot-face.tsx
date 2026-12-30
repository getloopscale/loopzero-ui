"use client";

import type { CSSProperties, SVGProps } from "react";
import { forwardRef, useImperativeHandle, useRef } from "react";
import {
  type BotFaceActivity,
  SMALLEST_WITH_ACTIVITY,
  stageOf,
} from "../../../lib/bot-face/activity.js";
import {
  type BotFaceLook,
  type BotFaceMood,
  botFaceFill,
  botFaceHairColor,
  drawFace,
  hashText,
  viewBoxOf,
} from "../../../lib/bot-face/drawing.js";
import { FacePaths } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";
import { ActivityScene, CallHeadset } from "./activity-scene.js";
import { MinimalSignals, WorkLoop } from "./minimal-signals.js";
import { type FollowPointer, usePointerFollow } from "./use-pointer-follow.js";

/** An activity that asks for something or ends shows it on the face too. */
const MOOD_OF: Partial<Record<BotFaceActivity, BotFaceMood>> = {
  approval: "waiting",
  done: "happy",
};

export interface BotFaceProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "children"> {
  /** Shape, color, hair, headwear, eyes, finish and what it holds. `botFaceFor(handle)` gives a stable one to a bot without a picked face. */
  look: BotFaceLook;
  /** What the bot is doing. Default `idle`. */
  mood?: BotFaceMood;
  /**
   * What the bot is busy with, acted out in front of it in place of what it holds. A bot in `error`
   * or `asleep` shows no activity, and neither does a face under 36 pixels.
   */
  activity?: BotFaceActivity;
  /** Width and height in pixels. Default 40. */
  size?: number;
  /** Draws the face without motion, for the small faces that repeat down a list. */
  still?: boolean;
  /**
   * Turns the head and the eyes toward the pointer: `true` wherever it is on the page, `"hover"` only
   * while it is over the face, which suits faces that repeat down a list. A `still` face follows too,
   * because the person started the motion.
   */
  followPointer?: FollowPointer;
  /** Springs into a new look, for a preview beside a picker. */
  morph?: boolean;
  /** Sets the rhythm of blinks. Pass the bot's handle so faces side by side do not blink together. */
  seed?: string;
  /** Accessible name, such as "Scout is thinking". Without it the face is decorative. */
  label?: string;
}

/**
 * BotFace: the face of a bot, moved by what the bot is doing. It blinks and glances around while
 * idle, looks up while it thinks and raises its hand while it waits for an answer. An activity puts
 * what it works on in front of it. Motion stops when the system asks for reduced motion.
 */
const BotFace = forwardRef<SVGSVGElement, BotFaceProps>(
  (
    {
      look,
      mood: givenMood,
      activity: givenActivity,
      size = 40,
      still = false,
      followPointer = false,
      morph = false,
      seed,
      label,
      className,
      style,
      onPointerEnter: onEnter,
      ...props
    },
    ref,
  ) => {
    const svg = useRef<SVGSVGElement>(null);
    useImperativeHandle(ref, () => svg.current as SVGSVGElement, []);
    const halted = givenMood === "error" || givenMood === "asleep";
    const activity = halted ? undefined : givenActivity;
    const mood = (activity && MOOD_OF[activity]) ?? givenMood ?? "idle";
    const scene = size < SMALLEST_WITH_ACTIVITY ? undefined : activity;
    const { tracking, onPointerEnter } = usePointerFollow(
      svg,
      mood === "asleep" ? false : followPointer,
    );

    const { box, head, hair, headwear, eyewear, eyes, mouth, item, clearance, fill, line } =
      drawFace(look, mood, size);
    const minimal = look.style === "minimal";
    const looping = minimal && !still && !scene && (mood === "writing" || mood === "listening");
    const loopColors: [string, string] = [botFaceFill(botFaceHairColor(look)), line];
    const drawn = [
      look.style,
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
        data-style={minimal ? "minimal" : undefined}
        data-activity={scene}
        data-stage={scene && stageOf(scene)}
        data-still={still || undefined}
        data-follows={tracking || undefined}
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
        onPointerEnter={(event) => {
          onEnter?.(event);
          onPointerEnter?.();
        }}
        {...props}
      >
        <g data-part="lean">
          {looping ? <WorkLoop half="far" colors={loopColors} /> : null}
          <g key={morph ? drawn : "head"} data-part={morph ? "morph" : undefined}>
            <g data-part="stage">
              <g data-part="body">
                <FacePaths paths={head} />
                {hair.length > 0 ? (
                  <g data-part="hair">
                    <FacePaths paths={hair} />
                  </g>
                ) : null}
                <FacePaths paths={headwear} />
                <g data-part="gaze">
                  <g data-part="look">
                    <FacePaths paths={eyewear} />
                    <g data-part="eyes">
                      <FacePaths paths={eyes} />
                    </g>
                    <FacePaths paths={mouth} />
                  </g>
                </g>
                {scene ? null : <FacePaths paths={item} />}
                {scene === "call" ? <CallHeadset fill={fill} band={!look.headwear} /> : null}
              </g>
            </g>
          </g>
          {looping ? <WorkLoop half="near" colors={loopColors} /> : null}
        </g>
        {minimal && !scene ? <MinimalSignals fill={fill} /> : null}
        {scene ? <ActivityScene key={scene} activity={scene} fill={fill} /> : null}
        {mood === "thinking" && !still && !scene && !minimal ? (
          <g data-part="dots" fill={fill} transform={clearance?.aside}>
            <circle cx={46} cy={-2} r={2.6} />
            <circle cx={54} cy={-4} r={2.6} />
            <circle cx={62} cy={-6} r={2.6} />
          </g>
        ) : null}
        {mood === "waiting" && !scene && !minimal ? (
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
