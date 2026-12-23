import type { SVGProps } from "react";
import {
  type BotFaceLook,
  type BotFaceMood,
  drawFace,
  type FacePath,
  viewBoxOf,
} from "./drawing.js";

export function FacePaths({ paths }: { paths: FacePath[] }) {
  return paths.map(({ d, fill = "none", stroke, strokeWidth, opacity, transform }) => (
    <path
      key={`${d}${fill}${stroke}${transform}`}
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      opacity={opacity}
      transform={transform}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ));
}

interface StillFaceProps extends SVGProps<SVGSVGElement> {
  look: BotFaceLook;
  size: number;
  mood?: BotFaceMood;
}

/** A face without motion, beside a name that already says whose it is. */
export function StillFace({ look, size, mood, ...props }: StillFaceProps) {
  const { box, head, hair, headwear, eyewear, eyes, mouth, item } = drawFace(look, mood, size);
  return (
    <svg viewBox={viewBoxOf(box)} width={size} height={size} aria-hidden="true" {...props}>
      <FacePaths paths={[...head, ...hair, ...headwear, ...eyewear, ...eyes, ...mouth, ...item]} />
    </svg>
  );
}
