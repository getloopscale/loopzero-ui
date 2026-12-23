import type { SVGProps } from "react";
import {
  type BotFaceLook,
  type BotFaceMood,
  FACE_VIEW_BOX,
  type FacePath,
  drawFace,
} from "./drawing.js";

export function FacePaths({ paths }: { paths: FacePath[] }) {
  return paths.map(({ d, fill = "none", stroke, strokeWidth }) => (
    <path
      key={d}
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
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
  const { head, eyes, mouth } = drawFace(look, mood);
  return (
    <svg viewBox={FACE_VIEW_BOX} width={size} height={size} aria-hidden="true" {...props}>
      <FacePaths paths={[...head, ...eyes, ...mouth]} />
    </svg>
  );
}
