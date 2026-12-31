"use client";

import { Check, CircleAlert, Clock, Loader2, Plus } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useLayoutEffect, useRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Button } from "../../primitives/button/index.js";
import { DropdownMenu } from "../../primitives/dropdown-menu/index.js";

/** How a step went in the run on screen. */
export type FlowNodeState = "running" | "waiting" | "done" | "failed";

/** A step of a flow. The app owns the flow; this is how one step of it looks. */
export interface FlowNode {
  id: string;
  title: string;
  /** What the step does, in the words of the person. Two lines show. */
  detail?: string;
  icon?: ReactNode;
  state?: FlowNodeState;
  /** The ways the flow can take after this step. They meet again below. */
  branches?: readonly FlowBranch[];
}

export interface FlowBranch {
  /** When the flow goes this way: "Yes". */
  label: string;
  nodes: readonly FlowNode[];
}

/** Where a new step goes. Without `in`, in the main line. */
export interface FlowPlace {
  in?: { id: string; branch: number };
  /** Before the step that has this position now. */
  index: number;
}

/** Something that can be added to the flow. */
export interface FlowStepKind {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface FlowCanvasProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
  /** What starts the flow. It is always first, and is selected like a step. */
  start: Omit<FlowNode, "branches">;
  nodes: readonly FlowNode[];
  /** The id of the open step, or of `start`. */
  selected?: string;
  onSelect?: (id: string) => void;
  /** What a new step can be. Without `onInsert` the flow is only shown. */
  kinds?: readonly FlowStepKind[];
  onInsert?: (kind: string, place: FlowPlace) => void;
}

const STATES = {
  running: { icon: Loader2, look: "text-muted-foreground [&_svg]:motion-safe:animate-spin" },
  waiting: { icon: Clock, look: "text-warning" },
  done: { icon: Check, look: "text-success" },
  failed: { icon: CircleAlert, look: "text-destructive" },
} as const;

type Shared = Pick<FlowCanvasProps, "selected" | "onSelect" | "kinds" | "onInsert">;

function StepCard({ node, selected, onSelect }: { node: FlowNode } & Shared) {
  const t = useLabels();
  const state = node.state === undefined ? undefined : STATES[node.state];
  return (
    <button
      type="button"
      data-slot="flow-step"
      data-state={node.state}
      aria-pressed={selected === node.id}
      onClick={() => onSelect?.(node.id)}
      className={cn(
        "border-border bg-card text-card-foreground relative z-10 grid w-60 gap-1 rounded-xl border px-3 py-2.5 text-left",
        "hover:border-foreground/40 focus-visible:ring-ring transition-colors focus-visible:ring-2 focus-visible:outline-none",
        "aria-pressed:border-foreground",
      )}
    >
      <span className="text-body-sm flex min-w-0 items-center gap-2">
        {node.icon === undefined ? null : (
          <span aria-hidden="true" className="text-muted-foreground shrink-0 [&_svg]:size-4">
            {node.icon}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate font-medium">{node.title}</span>
        {state === undefined || node.state === undefined ? null : (
          <span className={cn("text-body-sm flex shrink-0 items-center gap-1", state.look)}>
            <state.icon aria-hidden="true" className="size-3.5" />
            {t(`flowCanvas.${node.state}`)}
          </span>
        )}
      </span>
      {node.detail === undefined || node.detail === "" ? null : (
        <span className="text-body-sm text-muted-foreground line-clamp-2 break-words">
          {node.detail}
        </span>
      )}
    </button>
  );
}

const Line = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn("bg-border w-px", className ?? "h-4")} />
);

/** The line between two steps, with the button that puts a step there. */
function Gap({
  place,
  after,
  last = false,
  kinds = [],
  onInsert,
}: { place: FlowPlace; after: string; last?: boolean } & Shared) {
  const t = useLabels();
  if (onInsert === undefined || kinds.length === 0) return last ? null : <Line className="h-8" />;
  return (
    <>
      <Line />
      <DropdownMenu>
        <DropdownMenu.Trigger asChild>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="relative z-10 size-7 rounded-full"
            aria-label={t("flowCanvas.add", { step: after })}
          >
            <Plus />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="center">
          {kinds.map(({ value, label, icon }) => (
            <DropdownMenu.Item key={value} onSelect={() => onInsert(value, place)}>
              {icon}
              {label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu>
      {last ? null : <Line />}
    </>
  );
}

/** Steps one under the other. `end`: the line goes on below the last one. */
function Steps({
  nodes,
  within,
  before,
  end,
  ...shared
}: {
  nodes: readonly FlowNode[];
  within?: FlowPlace["in"];
  /** What comes before the first step. */
  before: string;
  end: boolean;
} & Shared) {
  const placeAt = (index: number): FlowPlace =>
    within === undefined ? { index } : { in: within, index };
  return (
    <>
      <Gap place={placeAt(0)} after={before} last={!end && nodes.length === 0} {...shared} />
      {nodes.map((node, index) => (
        <div key={node.id} className="flex flex-col items-center">
          <StepCard node={node} {...shared} />
          {node.branches === undefined || node.branches.length === 0 ? null : (
            <Branches id={node.id} branches={node.branches} {...shared} />
          )}
          <Gap
            place={placeAt(index + 1)}
            after={node.title}
            last={!end && index === nodes.length - 1}
            {...shared}
          />
        </div>
      ))}
    </>
  );
}

function Branches({
  id,
  branches,
  ...shared
}: { id: string; branches: readonly FlowBranch[] } & Shared) {
  return (
    <>
      <Line />
      <div className="flex">
        {branches.map(({ label, nodes }, branch) => {
          // From the middle of the first way to the middle of the last one.
          const across = cn(
            "bg-border absolute h-px",
            branch === 0 ? "left-1/2" : "left-0",
            branch === branches.length - 1 ? "right-1/2" : "right-0",
          );
          return (
            // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls.
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: a way is known by its position.
              key={branch}
              role="group"
              aria-label={label}
              className="relative flex min-w-[16.5rem] flex-col items-center px-3"
            >
              <span aria-hidden="true" className={cn(across, "top-0")} />
              <Line />
              <span className="text-body-sm text-muted-foreground py-1">{label}</span>
              <Steps nodes={nodes} within={{ id, branch }} before={label} end {...shared} />
              <Line className="min-h-2 flex-1" />
              <span aria-hidden="true" className={cn(across, "bottom-0")} />
            </div>
          );
        })}
      </div>
    </>
  );
}

/**
 * FlowCanvas: a flow as its steps, joined by lines, with the ways it can take side by side. It
 * scrolls when the flow is larger than its place.
 */
export const FlowCanvas = forwardRef<HTMLDivElement, FlowCanvasProps>(
  ({ start, nodes, selected, onSelect, kinds, onInsert, className, ...props }, ref) => {
    const shared = { selected, onSelect, kinds, onInsert };
    const content = useRef<HTMLDivElement>(null);
    const width = useRef<number>(undefined);
    // The steps are centered, so a flow wider than its place grows to both sides. Half of what it
    // grew keeps the line where it was, and puts it in the middle when the flow opens.
    useLayoutEffect(() => {
      const canvas = content.current?.parentElement;
      if (!canvas) return;
      canvas.scrollLeft += (canvas.scrollWidth - (width.current ?? canvas.clientWidth)) / 2;
      width.current = canvas.scrollWidth;
    });
    return (
      <div
        ref={ref}
        data-slot="flow-canvas"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a region that scrolls takes the keyboard.
        tabIndex={0}
        className={cn(
          "focus-visible:ring-ring overflow-auto focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
          className,
        )}
        {...props}
      >
        <div ref={content} className="mx-auto flex w-max min-w-full flex-col items-center p-6">
          <StepCard node={start} {...shared} />
          <Steps nodes={nodes} before={start.title} end={false} {...shared} />
        </div>
      </div>
    );
  },
);
FlowCanvas.displayName = "FlowCanvas";
