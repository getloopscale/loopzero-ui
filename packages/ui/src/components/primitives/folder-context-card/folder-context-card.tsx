import { ChevronRight, File, Folder } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { LabelText } from "../../../lib/i18n/label-text.client.js";
import type { IconComponent } from "../../../lib/types.js";

export interface FolderEntry {
  id: string;
  name: string;
  kind: "folder" | "file";
  /**
   * If true, the entry is expanded (icons + nested children).
   * Pure visual flag; toggling is the caller's job.
   */
  open?: boolean;
  /**
   * Optional nested entries when this is a folder.
   */
  children?: FolderEntry[];
  /** Optional adornment after the name (badge, modified indicator). */
  trailing?: ReactNode;
  /** Override the icon. */
  icon?: IconComponent;
}

interface FolderContextCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  /**
   * Root entries shown directly in the card.
   */
  entries: FolderEntry[];
  /**
   * Fires when an entry row is clicked. Without it the rows are not interactive.
   */
  onEntryClick?: (id: string) => void;
}

/**
 * FolderContextCard — file/folder tree fragment for the right inspector.
 *
 * Visual: 1-level tree with chevron indicating expanded state. Renders nested
 * children recursively, but does not manage open state — caller controls
 * `entry.open` and reacts to `onEntryClick`.
 */
const FolderContextCard = forwardRef<HTMLElement, FolderContextCardProps>(
  ({ className, title, entries, onEntryClick, ...props }, ref) => {
    return (
      <section
        data-slot="folder-context-card"
        ref={ref}
        className={cn("border-border bg-card rounded-xl border p-4", className)}
        {...props}
      >
        {title ? (
          <header className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-title-md min-w-0 tracking-tight [overflow-wrap:anywhere]">
              {title}
            </h3>
          </header>
        ) : null}
        {entries.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">
            <LabelText id="folderContextCard.empty" />
          </p>
        ) : (
          <Tree entries={entries} {...(onEntryClick ? { onEntryClick } : {})} depth={0} />
        )}
      </section>
    );
  },
);
FolderContextCard.displayName = "FolderContextCard";

function Tree({
  entries,
  onEntryClick,
  depth,
}: {
  entries: FolderEntry[];
  onEntryClick?: (id: string) => void;
  depth: number;
}) {
  return (
    <ul className={cn("grid", depth === 0 ? "gap-0.5" : "gap-0")}>
      {entries.map((entry) => {
        const IconComp = entry.icon ?? (entry.kind === "folder" ? Folder : File);
        const hasChildren = entry.kind === "folder" && entry.children && entry.children.length > 0;
        return (
          <li key={entry.id} className="min-w-0">
            <button
              type="button"
              onClick={onEntryClick && (() => onEntryClick(entry.id))}
              disabled={!onEntryClick}
              aria-expanded={hasChildren ? !!entry.open : undefined}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2 py-1.5",
                "text-body-sm text-foreground font-sans",
                "enabled:hover:bg-muted transition-colors enabled:cursor-pointer",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              )}
              style={{ paddingLeft: `${0.5 + depth * 0.9}rem` }}
            >
              {hasChildren ? (
                <ChevronRight
                  className={cn(
                    "text-muted-foreground size-3 shrink-0 transition-transform",
                    entry.open && "rotate-90",
                  )}
                  aria-hidden="true"
                />
              ) : (
                <span className="w-3 shrink-0" aria-hidden="true" />
              )}
              <IconComp
                className={cn(
                  "size-4 shrink-0",
                  entry.kind === "folder" ? "text-primary" : "text-muted-foreground",
                )}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-left" title={entry.name}>
                {entry.name}
              </span>
              {entry.trailing}
            </button>
            {hasChildren && entry.open ? (
              <Tree
                entries={entry.children as FolderEntry[]}
                {...(onEntryClick ? { onEntryClick } : {})}
                depth={depth + 1}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export { FolderContextCard };
