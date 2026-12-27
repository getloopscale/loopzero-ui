"use client";

import { ChevronRight } from "lucide-react";
import type { HTMLAttributes } from "react";
import { forwardRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";
import {
  type DiffHunk,
  type DiffLineKind,
  parseUnifiedDiffToHunks,
} from "../../../lib/unified-diff.js";

interface DiffViewerProps extends HTMLAttributes<HTMLDivElement> {
  /** Path of the file being diffed. */
  path: string;
  /** Diff stats summary. */
  stats?: { added: number; removed: number };
  /** Structured hunks. Provide this OR `diff` (a unified diff string). */
  hunks?: DiffHunk[];
  /**
   * A raw unified diff string (`+`/`-`/context lines, `@@` hunk headers, optional
   * `+++`/`---` file headers). Parsed into hunks via {@link parseUnifiedDiffToHunks} when `hunks`
   * is not provided. Convenience for callers that already hold a unified diff (e.g. a
   * coding agent's file artifact).
   */
  diff?: string;
}

const lineBg: Record<DiffLineKind, string> = {
  added: "bg-success/[0.08]",
  removed: "bg-destructive/[0.08]",
  unchanged: "",
  meta: "bg-muted/60 text-muted-foreground",
};

const sign: Record<DiffLineKind, string> = {
  added: "+",
  removed: "-",
  unchanged: " ",
  meta: "@",
};

/**
 * DiffViewer — unified diff rendering, no external dep.
 *
 * Visual: two gutter columns (old/new line numbers) + sign + monospaced content.
 * Added/removed rows tinted in success/destructive. A collapsed hunk is
 * one row, "N unmodified lines", that opens and closes when it holds the lines. Without any hunk it says "No changes.". Lines wider than the panel scroll sideways inside it.
 *
 * For syntax highlighting, the consumer can render `content` via their own
 * highlighter and pass `unchanged` lines with already-highlighted strings (not
 * common; usually plain text is enough for the brutalist console aesthetic).
 */
const DiffViewer = forwardRef<HTMLDivElement, DiffViewerProps>(
  ({ className, path, stats, hunks, diff, ...props }, ref) => {
    const t = useLabels();
    const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
    const toggle = (id: string) =>
      setOpened((before) => {
        const after = new Set(before);
        if (!after.delete(id)) after.add(id);
        return after;
      });
    const resolvedHunks = hunks ?? (diff != null ? parseUnifiedDiffToHunks(diff) : []);
    return (
      <div
        data-slot="diff-viewer"
        ref={ref}
        className={cn(
          "border-border bg-card text-card-foreground flex flex-col overflow-hidden rounded-xl border font-mono",
          className,
        )}
        {...props}
      >
        <header className="border-border/40 bg-muted/30 flex shrink-0 items-center justify-between gap-3 border-b px-3 py-2">
          <span className="text-code-sm text-foreground min-w-0 break-all">{path}</span>
          {stats ? (
            <span className="text-code-sm shrink-0 font-mono">
              <span className="text-success">+{stats.added}</span>{" "}
              <span className="text-destructive">-{stats.removed}</span>
            </span>
          ) : null}
        </header>
        <div
          {...scrollRegion(t("diffViewer.changesIn", { path }))}
          className={cn(SCROLL_REGION_FOCUS, "text-code-sm min-h-0 overflow-auto")}
        >
          {resolvedHunks.length === 0 ? (
            <p className="text-muted-foreground px-3 py-2">{t("diffViewer.empty")}</p>
          ) : (
            <ol className="w-max min-w-full">
              {resolvedHunks.map((hunk) => (
                <li key={hunk.id}>
                  {hunk.collapsed ? (
                    <button
                      type="button"
                      aria-expanded={opened.has(hunk.id)}
                      disabled={hunk.lines.length === 0}
                      onClick={() => toggle(hunk.id)}
                      className="text-muted-foreground enabled:hover:bg-muted/60 focus-visible:ring-ring flex min-h-6 w-full items-center gap-1.5 px-3 py-1 text-left italic focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                    >
                      <ChevronRight
                        className={cn("size-3 shrink-0", opened.has(hunk.id) && "rotate-90")}
                        aria-hidden="true"
                      />
                      {t("diffViewer.unmodified", { count: hunk.lines.length })}
                    </button>
                  ) : null}
                  {hunk.collapsed && !opened.has(hunk.id) ? null : (
                    <>
                      {hunk.header ? (
                        <div className="bg-muted/60 text-muted-foreground px-3 py-1">
                          {hunk.header}
                        </div>
                      ) : null}
                      <table
                        className="w-full border-collapse"
                        aria-label={t("diffViewer.hunk", { path })}
                      >
                        <tbody>
                          {hunk.lines.map((line, idx) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: the lines of a hunk never reorder
                            <tr key={`${hunk.id}-${idx}`} className={lineBg[line.kind]}>
                              <td className="text-muted-foreground px-2 text-right tabular-nums select-none">
                                {line.oldNumber ?? ""}
                              </td>
                              <td className="text-muted-foreground px-2 text-right tabular-nums select-none">
                                {line.newNumber ?? ""}
                              </td>
                              <td
                                className={cn(
                                  "pr-1 pl-2 select-none",
                                  line.kind === "added" && "text-success",
                                  line.kind === "removed" && "text-destructive",
                                  line.kind === "meta" && "text-muted-foreground",
                                )}
                              >
                                {sign[line.kind]}
                              </td>
                              <td
                                className={cn(
                                  "w-full whitespace-pre",
                                  line.kind === "added" && "text-success",
                                  line.kind === "removed" && "text-destructive",
                                )}
                              >
                                {line.content}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    );
  },
);
DiffViewer.displayName = "DiffViewer";

export { DiffViewer };
