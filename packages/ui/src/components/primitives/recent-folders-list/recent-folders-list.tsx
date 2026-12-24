"use client";

import { Folder } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export interface RecentFolder {
  id: string;
  name: ReactNode;
  path: string;
  /** When true, the row is highlighted as selected. */
  active?: boolean;
}

interface RecentFoldersListProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onSelect"> {
  /** Default: "Recent folders". Pass `null` for no title. */
  title?: ReactNode;
  folders: RecentFolder[];
  /** Fires when a folder is chosen. Without it the rows are not interactive. */
  onSelect?: (id: string) => void;
}

/**
 * RecentFoldersList — recently-used folders for the Files picker.
 *
 * Visual: a stack of rows with folder icon + name + path (smaller, muted),
 * active row highlighted with a brand-color bg.
 */
const RecentFoldersList = forwardRef<HTMLDivElement, RecentFoldersListProps>(
  ({ className, title, folders, onSelect, ...props }, ref) => {
    const t = useLabels();
    const heading = title === undefined ? t("recentFoldersList.title") : title;
    return (
      <div
        data-slot="recent-folders-list"
        ref={ref}
        className={cn("border-border bg-card overflow-hidden rounded-xl border", className)}
        {...props}
      >
        {heading ? (
          <p className="border-border/40 text-label-caps text-muted-foreground border-b px-3 py-2 font-mono tracking-wider [overflow-wrap:anywhere] uppercase">
            {heading}
          </p>
        ) : null}
        {folders.length === 0 ? (
          <p className="text-body-sm text-muted-foreground px-3 py-2">
            {t("recentFoldersList.empty")}
          </p>
        ) : null}
        <ul>
          {folders.map((folder) => (
            <li key={folder.id}>
              <button
                type="button"
                onClick={() => onSelect?.(folder.id)}
                disabled={!onSelect}
                aria-current={folder.active ? "true" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2",
                  "text-left transition-colors enabled:cursor-pointer",
                  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
                  folder.active ? "bg-primary/10 text-primary" : "enabled:hover:bg-muted",
                )}
              >
                <Folder
                  className={cn(
                    "size-4 shrink-0",
                    folder.active ? "text-primary" : "text-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span
                    className="text-body-sm block truncate font-medium"
                    title={typeof folder.name === "string" ? folder.name : undefined}
                  >
                    {folder.name}
                  </span>
                  <span
                    className="text-label text-muted-foreground block truncate font-mono"
                    title={folder.path}
                  >
                    {folder.path}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  },
);
RecentFoldersList.displayName = "RecentFoldersList";

export { RecentFoldersList };
