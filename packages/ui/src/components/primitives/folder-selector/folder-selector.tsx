"use client";

import { ChevronDown, Folder } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

interface FolderSelectorProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Currently selected absolute path. An empty string asks for a folder instead. */
  path: string;
  /**
   * Render in compact mode: a 32px chip with tighter side padding, in place of the default
   * 40px chip. Both sizes keep the chevron and the gaps, and both are as wide as their
   * content; pass a width class through `className` to stretch the chip.
   */
  compact?: boolean;
}

/**
 * FolderSelector — chip showing the active working directory.
 *
 * Visual: folder icon + monospaced path (cut at the end, with the whole path in a tooltip) + chevron.
 * Stateless: caller handles the actual folder-picker dialog.
 */
const FolderSelector = forwardRef<HTMLButtonElement, FolderSelectorProps>(
  ({ className, path, compact, ...props }, ref) => {
    const t = useLabels();
    return (
      <button
        data-slot="folder-selector"
        ref={ref}
        type="button"
        className={cn(
          "border-border/60 bg-card inline-flex max-w-full min-w-0 items-center gap-2 rounded-lg border",
          "text-code-sm text-foreground font-mono",
          "duration-base ease-out-soft transition-colors",
          "hover:border-primary/40 hover:bg-muted",
          "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          compact ? "h-8 px-2.5" : "h-10 px-3",
          className,
        )}
        {...props}
      >
        <Folder className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
        <span
          className={cn("min-w-0 flex-1 truncate text-left", !path && "text-muted-foreground")}
          title={path || undefined}
        >
          {path || t("folderSelector.empty")}
        </span>
        <ChevronDown className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
      </button>
    );
  },
);
FolderSelector.displayName = "FolderSelector";

export { FolderSelector };
