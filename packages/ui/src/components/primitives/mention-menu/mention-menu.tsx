"use client";

import { AtSign, Hash, type LucideIcon, Slash } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";

export interface MentionItem {
  id: string;
  /** Primary label shown on the row. */
  label: ReactNode;
  /** Secondary one-line description (optional). */
  description?: ReactNode;
  /** Optional per-row icon override. */
  icon?: IconComponent;
}

/** Trigger character — drives the default header + icon if not overridden. */
export type MentionTrigger = "/" | "@" | "#";

interface MentionMenuProps {
  /** Whether the panel is open. The consumer (composer) controls this. */
  open: boolean;
  /** Trigger character that opened the menu — used for default title + icon. */
  trigger: MentionTrigger;
  /** Items to display (already filtered by the consumer). */
  items: MentionItem[];
  /** Fires when the user selects an item via click, Enter or Tab. */
  onSelect: (item: MentionItem) => void;
  /** Fires when the user dismisses (Esc, click outside). */
  onClose: () => void;
  /** Title above the list. Defaults to the trigger's domain ("Commands", "Files", "Memories"). */
  title?: ReactNode;
  /** Empty-state message when items is empty. */
  emptyLabel?: ReactNode;
  /** Override the alignment relative to its anchor. Default: above-left. */
  className?: string;
  /** Id of the list, for `aria-controls` on the text field that opened it. */
  id?: string;
  /**
   * Tells the id of the highlighted option, or null without one. Focus stays in the text field, so
   * the field needs it as `aria-activedescendant` for a screen reader to say the option.
   */
  onActiveChange?: (optionId: string | null) => void;
}

const DEFAULT_TITLE = {
  "/": "mentionMenu.commands",
  "@": "mentionMenu.files",
  "#": "mentionMenu.memories",
} as const satisfies Record<MentionTrigger, MessageKey>;

const DEFAULT_ICON: Record<MentionTrigger, LucideIcon> = {
  "/": Slash,
  "@": AtSign,
  "#": Hash,
};

/**
 * MentionMenu — keyboard-navigable popover for slash-command / @file / #memory
 * triggers inside an agent composer.
 *
 * Generic by design: the consumer decides what items appear for each trigger
 * (commands list, file search, memory lookup, …). MentionMenu owns the visual
 * presentation, selection highlight, Esc/Enter/Arrow keys.
 *
 * Position: absolute, anchored to the closest positioned ancestor — usually
 * the composer wrapper. Default `bottom-full left-0` (above the composer).
 */
export function MentionMenu({
  open,
  trigger,
  items,
  onSelect,
  onClose,
  title,
  emptyLabel,
  className,
  id,
  onActiveChange,
}: MentionMenuProps) {
  const t = useLabels();
  const generatedId = useId();
  const listId = id ?? generatedId;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const resolvedTitle = title ?? t(DEFAULT_TITLE[trigger]);
  const TriggerIcon = DEFAULT_ICON[trigger];

  // Clamp the highlighted index whenever items change.
  useEffect(() => {
    if (activeIndex >= items.length) setActiveIndex(Math.max(0, items.length - 1));
  }, [items.length, activeIndex]);

  // Reset highlight when the menu opens / trigger changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset on open/trigger
  useEffect(() => {
    if (open) setActiveIndex(0);
  }, [open, trigger]);

  // Global keyboard handler — Arrows / Enter / Esc. Captures while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // While a word is being composed (Japanese, Chinese, accents), these keys belong to the
      // input method.
      if (e.isComposing) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) {
        if (items.length === 0) return;
        e.preventDefault();
        const item = items[activeIndex];
        if (item) onSelect(item);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, items, activeIndex, onSelect, onClose]);

  // Pointer down anywhere outside the menu dismisses it, as Escape does.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const root = rootRef.current;
      if (root && e.target instanceof Node && root.contains(e.target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, onClose]);

  const activeId = open && items[activeIndex] ? `${listId}-${activeIndex}` : null;
  useLayoutEffect(() => {
    onActiveChange?.(activeId);
    if (activeId) activeRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [activeId, onActiveChange]);

  if (!open) return null;

  return (
    <div
      ref={rootRef}
      data-slot="mention-menu"
      className={cn(
        "absolute bottom-full left-0 z-40 mb-2 w-[22rem] max-w-full",
        "bg-popover text-popover-foreground overflow-hidden rounded-lg border shadow-md",
        "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
        className,
      )}
      data-state="open"
    >
      <div className="border-border/40 bg-muted/30 flex items-center justify-between gap-2 border-b px-3 py-2">
        <span className="text-label text-muted-foreground inline-flex items-center gap-1.5 font-mono tracking-wider uppercase">
          <TriggerIcon className="size-3" aria-hidden="true" />
          {resolvedTitle}
        </span>
        {items.length > 0 ? (
          <span className="text-label text-muted-foreground font-mono tabular-nums">
            {items.length}
          </span>
        ) : null}
      </div>
      {items.length === 0 ? (
        <div role="status" className="text-body-sm text-muted-foreground px-3 py-4">
          {emptyLabel ?? t("mentionMenu.empty")}
        </div>
      ) : (
        <div
          role="listbox"
          id={listId}
          aria-label={typeof resolvedTitle === "string" ? resolvedTitle : t("mentionMenu.label")}
          tabIndex={-1}
          className="max-h-[18rem] overflow-y-auto py-1"
        >
          {items.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={active ? activeRef : undefined}
                id={`${listId}-${idx}`}
                type="button"
                role="option"
                aria-selected={active}
                tabIndex={-1}
                onMouseEnter={() => setActiveIndex(idx)}
                // Prevent textarea from losing focus on click so the caret stays put.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelect(item)}
                className={cn(
                  "flex w-full items-start gap-3 px-3 py-2 text-left",
                  "duration-base ease-out-soft transition-colors",
                  active ? "bg-muted" : "hover:bg-muted/60",
                )}
                data-active={active || undefined}
              >
                {Icon ? (
                  <Icon
                    className="text-muted-foreground mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span
                    title={typeof item.label === "string" ? item.label : undefined}
                    className="text-code-md truncate font-mono font-medium"
                  >
                    {item.label}
                  </span>
                  {item.description ? (
                    <span
                      title={typeof item.description === "string" ? item.description : undefined}
                      className="text-label text-muted-foreground truncate font-sans"
                    >
                      {item.description}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
