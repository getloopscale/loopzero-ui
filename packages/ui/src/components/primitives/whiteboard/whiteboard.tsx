"use client";

import { type KeyboardEvent, useEffect, useId, useMemo, useRef } from "react";
/**
 * `<Whiteboard>` — view-only primitive that turns a JSON scene into a
 * hand-drawn SVG. Lives in the isolated subpath `loopzero-ui/whiteboard`.
 */
import rough from "roughjs";
import type { RoughGenerator } from "roughjs/bin/generator.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { relativeLuminance } from "../../../themes/contrast.js";
import { renderScene } from "./render/scene.js";
import type { WhiteboardScene, WhiteboardSceneInput } from "./schema.js";
import { type ValidationError, validateScene } from "./validate.js";
import { usePointerPan } from "./viewport/use-pointer-pan.js";
import { useViewport } from "./viewport/use-viewport.js";

/** Input type accepted by the component (defaults like `headEnd` are optional). */
export type WhiteboardData = WhiteboardSceneInput;
export type { ValidationError } from "./validate.js";

export interface WhiteboardProps {
  /** The scene to render. Validated with Zod on every change. */
  data: WhiteboardData | unknown;
  className?: string;
  /** Starting zoom level (clamped 0.1–8). Default 1. */
  initialZoom?: number;
  /** World coordinate centered in the viewport on first render. */
  initialCenter?: [number, number];
  /** When true, computes a bounding box of all elements and zooms to fit. */
  fitOnLoad?: boolean;
  /** Called once per validation failure with the list of errors (EC-6: in useEffect, not render). */
  onValidationError?: (errors: ValidationError[]) => void;
  /**
   * Whether the drawing can be moved and zoomed: drag, wheel, and with the focus on it the arrow
   * keys, `+`, `-` and `0`. Turn it off for a still picture that lets the page scroll. Default true.
   */
  interactive?: boolean;
  /** Accessible label for the SVG (defaults to "Whiteboard diagram"). */
  "aria-label"?: string;
}

// Width of one character as a share of the font size. Text is not measured (the bounds are
// also computed on the server), so this errs wide: 0.62em covers the hand font and monospace.
const TEXT_CHAR_WIDTH_EM = 0.62;
// Matches the `dy` between lines in render/text.tsx.
const TEXT_LINE_HEIGHT_EM = 1.2;
const TEXT_DEFAULT_FONT_SIZE = 18;

/** Estimated box of a text element, honouring its alignment and its hanging baseline. */
function textBox(el: Extract<WhiteboardScene["elements"][number], { type: "text" }>): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} {
  const fontSize = el.fontSize ?? TEXT_DEFAULT_FONT_SIZE;
  const lines = el.text.split("\n");
  const longest = Math.max(...lines.map((line) => line.length));
  const width = longest * fontSize * TEXT_CHAR_WIDTH_EM;
  const height = fontSize + (lines.length - 1) * fontSize * TEXT_LINE_HEIGHT_EM;
  const minX =
    el.align === "center" ? el.x - width / 2 : el.align === "right" ? el.x - width : el.x;
  return { minX, minY: el.y, maxX: minX + width, maxY: el.y + height };
}

function computeBounds(scene: WhiteboardScene): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} | null {
  if (scene.elements.length === 0) return null;
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const el of scene.elements) {
    const x1 = el.x;
    const y1 = el.y;
    let x2 = el.x;
    let y2 = el.y;
    if (el.type === "rect" || el.type === "ellipse" || el.type === "diamond") {
      x2 = el.x + el.w;
      y2 = el.y + el.h;
    } else if (el.type === "line" || el.type === "arrow") {
      x2 = el.to[0];
      y2 = el.to[1];
    } else if (el.type === "text") {
      const box = textBox(el);
      if (box.minX < minX) minX = box.minX;
      if (box.minY < minY) minY = box.minY;
      if (box.maxX > maxX) maxX = box.maxX;
      if (box.maxY > maxY) maxY = box.maxY;
      continue;
    } else if (el.type === "freedraw") {
      for (const [px, py] of el.points) {
        const tx = el.x + px;
        const ty = el.y + py;
        if (tx < minX) minX = tx;
        if (ty < minY) minY = ty;
        if (tx > maxX) maxX = tx;
        if (ty > maxY) maxY = ty;
      }
      continue;
    }
    if (x1 < minX) minX = x1;
    if (y1 < minY) minY = y1;
    if (x2 < minX) minX = x2;
    if (y2 < minY) minY = y2;
    if (x1 > maxX) maxX = x1;
    if (y1 > maxY) maxY = y1;
    if (x2 > maxX) maxX = x2;
    if (y2 > maxY) maxY = y2;
  }
  if (!Number.isFinite(minX)) return null;
  return { minX, minY, maxX, maxY };
}

/** How far one press of a key moves (in scene units at zoom 1) and zooms (as an exponent). */
// The ink and the bone of the LoopScale palette.
const DARK_INK = "#16191a";
const LIGHT_INK = "#e7e6e0";

const KEY_PAN = 40;
const KEY_ZOOM = 0.2;

export function Whiteboard({
  data,
  className,
  initialZoom,
  initialCenter,
  fitOnLoad,
  onValidationError,
  interactive = true,
  "aria-label": ariaLabel,
}: WhiteboardProps) {
  const t = useLabels();
  const helpId = useId();
  const validation = useMemo(() => validateScene(data), [data]);
  const scene = validation.ok ? validation.scene : null;

  // EC-6: side effects only inside useEffect — never call user callbacks in render.
  // The latest callback is read from a ref, so a parent passing a new function on each
  // render does not report the same failure again; only a new validation result does.
  const onValidationErrorRef = useRef(onValidationError);
  onValidationErrorRef.current = onValidationError;
  useEffect(() => {
    if (!validation.ok) onValidationErrorRef.current?.(validation.errors);
  }, [validation]);

  // Stable rough.js generator across renders.
  const generator: RoughGenerator | null = useMemo(() => {
    if (typeof globalThis === "undefined") return null;
    try {
      return rough.generator();
    } catch {
      return null;
    }
  }, []);

  // Fallback dimensions for invalid scenes (still render a valid svg).
  const sceneWidth = scene?.width ?? 400;
  const sceneHeight = scene?.height ?? 300;
  const sceneBackground = scene?.background;
  // Lines without a color of their own follow the page, which may be light on a light background.
  const brightness = sceneBackground ? relativeLuminance(sceneBackground) : null;
  const ink = brightness === null ? undefined : brightness > 0.18 ? DARK_INK : LIGHT_INK;

  const viewport = useViewport({
    width: sceneWidth,
    height: sceneHeight,
    initialZoom,
    initialCenter,
  });

  const svgRef = useRef<SVGSVGElement | null>(null);

  const fitTo = viewport.fitTo;
  // EC-14: fitOnLoad must run in useEffect (after mount), not during render.
  useEffect(() => {
    if (!fitOnLoad || !scene) return;
    const bounds = computeBounds(scene);
    if (!bounds) return;
    fitTo(bounds, { width: sceneWidth, height: sceneHeight });
  }, [fitOnLoad, scene, sceneWidth, sceneHeight, fitTo]);

  const size = useMemo(
    () => ({ width: sceneWidth, height: sceneHeight }),
    [sceneWidth, sceneHeight],
  );
  const pointer = usePointerPan(svgRef, viewport, size, interactive);

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const zoom = (delta: number) => viewport.zoomAt(size.width / 2, size.height / 2, delta, size);
    const moves: Record<string, () => void> = {
      ArrowLeft: () => viewport.pan(KEY_PAN, 0),
      ArrowRight: () => viewport.pan(-KEY_PAN, 0),
      ArrowUp: () => viewport.pan(0, KEY_PAN),
      ArrowDown: () => viewport.pan(0, -KEY_PAN),
      "+": () => zoom(KEY_ZOOM),
      "=": () => zoom(KEY_ZOOM),
      "-": () => zoom(-KEY_ZOOM),
      "0": viewport.reset,
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    move();
  };

  const label = ariaLabel ?? t("whiteboard.label");

  const message = !scene
    ? t("whiteboard.invalid")
    : scene.elements.length === 0
      ? t("whiteboard.empty")
      : null;

  return (
    <svg
      data-slot="whiteboard"
      ref={svgRef}
      viewBox={viewport.viewBox(size)}
      width={sceneWidth}
      height={sceneHeight}
      className={cn(
        "h-auto max-w-full",
        interactive &&
          "focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      role="img"
      aria-label={label}
      aria-describedby={interactive ? helpId : undefined}
      tabIndex={interactive ? 0 : undefined}
      xmlns="http://www.w3.org/2000/svg"
      data-whiteboard-state={scene ? "ok" : "invalid"}
      {...(interactive
        ? {
            ...pointer,
            onKeyDown,
            style: { color: ink, touchAction: "none", userSelect: "none" },
          }
        : ink
          ? { style: { color: ink } }
          : undefined)}
    >
      <title>{label}</title>
      {interactive ? <desc id={helpId}>{t("whiteboard.help")}</desc> : null}
      {sceneBackground ? (
        <rect
          x={0}
          y={0}
          width={sceneWidth}
          height={sceneHeight}
          fill={sceneBackground}
          data-layer="background"
        />
      ) : null}
      {scene && generator ? renderScene(scene, generator) : null}
      {message ? (
        <text
          x={sceneWidth / 2}
          y={sceneHeight / 2}
          textAnchor="middle"
          fill="currentColor"
          fillOpacity={0.7}
          fontSize={14}
        >
          {message}
        </text>
      ) : null}
    </svg>
  );
}
