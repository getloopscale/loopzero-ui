"use client";

import { ChevronDown, GitCommitHorizontal, X } from "lucide-react";
import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

export interface ReviewFile {
  /** File path, e.g. "agents/support-agent.ts". */
  path: string;
  additions: number;
  deletions: number;
  /** Unified diff string (`+`/`-`/context lines, optional `+++`/`---` headers). */
  diff: string;
}

interface CodeReviewPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  files: ReviewFile[];
  /** When set, only that file's diff is shown; null/undefined shows all. */
  selectedPath?: string | null;
  onSelect?: (path: string | null) => void;
  onClose?: () => void;
  /**
   * Provide to enable the Commit action; omit to leave it disabled. May return a promise: the
   * button then waits for it, and a rejection is shown under the toolbar.
   */
  onCommit?: () => void | Promise<void>;
}

interface DiffRow {
  kind: "add" | "del" | "ctx" | "meta";
  oldNo?: number;
  newNo?: number;
  text: string;
}

const HUNK_HEADER = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
const GIT_HEADER = /^(diff --git|index |new file mode|deleted file mode|similarity|rename )/;

function parseDiff(diff: string): DiffRow[] {
  const rows: DiffRow[] = [];
  let oldNo = 1;
  let newNo = 1;
  let inHunk = false;
  const lines = diff.split("\n");
  if (lines.at(-1) === "") lines.pop();
  for (const line of lines) {
    const hunk = HUNK_HEADER.exec(line);
    if (hunk) {
      inHunk = true;
      oldNo = Number(hunk[1]);
      newNo = Number(hunk[2]);
      rows.push({ kind: "meta", text: line });
      continue;
    }
    if (line.startsWith("\\")) continue;
    if (line.startsWith("+++") || line.startsWith("---") || (!inHunk && GIT_HEADER.test(line))) {
      rows.push({ kind: "meta", text: line });
      continue;
    }
    if (line.startsWith("+")) {
      rows.push({ kind: "add", newNo: newNo++, text: line });
      continue;
    }
    if (line.startsWith("-")) {
      rows.push({ kind: "del", oldNo: oldNo++, text: line });
      continue;
    }
    rows.push({ kind: "ctx", oldNo: oldNo++, newNo: newNo++, text: line });
  }
  return rows;
}

const DIFF_ROW_CLASS: Record<DiffRow["kind"], string> = {
  add: "bg-success/[0.08] text-success",
  del: "bg-destructive/[0.08] text-destructive",
  ctx: "text-foreground",
  meta: "text-muted-foreground",
};

function FileDiff({ file }: { file: ReviewFile }) {
  const t = useLabels();
  return (
    <div
      className="border-border/40 bg-card shrink-0 overflow-hidden rounded-xl border"
      data-testid="review-file-diff"
      data-path={file.path}
    >
      <div className="border-border/40 flex items-center gap-2 border-b px-3 py-1.5 font-mono text-xs">
        <span className="text-foreground min-w-0 truncate" title={file.path}>
          {file.path}
        </span>
        <span className="text-success ml-auto shrink-0">+{file.additions}</span>
        <span className="text-destructive shrink-0">-{file.deletions}</span>
      </div>
      <pre
        {...scrollRegion(t("codeReviewPanel.diffOf", { path: file.path }))}
        className={cn(SCROLL_REGION_FOCUS, "overflow-auto font-mono text-xs leading-relaxed")}
      >
        <code className="block w-max min-w-full">
          {parseDiff(file.diff).map((row, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: the lines of a diff never reorder
              key={index}
              data-testid={`diff-line-${row.kind}`}
              className={cn("flex", DIFF_ROW_CLASS[row.kind])}
            >
              <span className="border-border/30 text-muted-foreground w-10 shrink-0 border-r px-1 text-right select-none">
                {row.kind === "meta" ? "" : (row.newNo ?? row.oldNo)}
              </span>
              <span className="flex-1 px-2 whitespace-pre">{row.text || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

/**
 * CodeReviewPanel — a code-agent review surface: a toolbar with aggregate change counters
 * and a Commit action, a column of per-file unified diffs, and an "All files" tree to filter
 * to one file. Controlled selection via `selectedPath` + `onSelect`.
 */
const CodeReviewPanel = forwardRef<HTMLDivElement, CodeReviewPanelProps>(
  ({ className, files, selectedPath, onSelect, onClose, onCommit, ...props }, ref) => {
    const t = useLabels();
    const commit = useAsyncAction();
    const additions = files.reduce((a, f) => a + f.additions, 0);
    const deletions = files.reduce((a, f) => a + f.deletions, 0);
    const shown = selectedPath ? files.filter((f) => f.path === selectedPath) : files;

    return (
      <div
        data-slot="code-review-panel"
        ref={ref}
        className={cn(
          "border-border/40 flex min-h-0 w-full flex-col overflow-hidden rounded-xl border",
          className,
        )}
        {...props}
      >
        <div className="border-border/40 bg-card/80 flex flex-wrap items-center gap-1 border-b px-3 py-2">
          <span className="bg-muted/50 text-foreground flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-medium">
            {t("codeReviewPanel.review")}
            {onClose ? (
              <button
                type="button"
                aria-label={t("codeReviewPanel.close")}
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring -my-0.5 -mr-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            ) : null}
          </span>
          <span className="ml-auto flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">
              {t("codeReviewPanel.unstaged")} <span className="text-success">+{additions}</span>{" "}
              <span className="text-destructive">-{deletions}</span>
            </span>
            <button
              type="button"
              onClick={() => onCommit && commit.run(onCommit)}
              disabled={!onCommit || commit.pending}
              className="focus-visible:ring-ring bg-muted/60 text-foreground hover:bg-muted flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-default disabled:opacity-50"
            >
              <GitCommitHorizontal className="size-3.5" aria-hidden="true" />
              {t(commit.pending ? "codeReviewPanel.committing" : "codeReviewPanel.commit")}
            </button>
          </span>
        </div>
        {commit.error !== undefined ? (
          <p
            role="alert"
            className="border-border/40 text-body-sm text-destructive border-b px-3 py-2 [overflow-wrap:anywhere]"
          >
            {t("codeReviewPanel.commitFailed", { error: commit.error })}
          </p>
        ) : null}
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-auto p-3">
            {shown.map((file) => (
              <FileDiff key={file.path} file={file} />
            ))}
            {shown.length === 0 ? (
              <p className="text-body-sm text-muted-foreground [overflow-wrap:anywhere]">
                {files.length > 0 && selectedPath
                  ? t("codeReviewPanel.unknownFile", { path: selectedPath })
                  : t("codeReviewPanel.empty")}
              </p>
            ) : null}
          </div>
          {files.length > 0 ? (
            <div className="border-border/40 max-h-36 shrink-0 overflow-auto border-t px-2 py-2.5 sm:max-h-none sm:w-36 sm:border-t-0 sm:border-l">
              <button
                type="button"
                onClick={() => onSelect?.(null)}
                aria-current={selectedPath == null ? "true" : undefined}
                className={cn(
                  "focus-visible:ring-ring hover:bg-muted/40 flex w-full cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  selectedPath == null ? "bg-muted/50 text-foreground" : "text-muted-foreground",
                )}
              >
                <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
                {t("codeReviewPanel.allFiles")}
              </button>
              <ul aria-label={t("codeReviewPanel.files")} className="mt-1 space-y-0.5">
                {files.map((file) => {
                  const name = file.path.split("/").at(-1) ?? file.path;
                  const active = selectedPath === file.path;
                  return (
                    <li key={file.path}>
                      <button
                        type="button"
                        onClick={() => onSelect?.(file.path)}
                        aria-current={active ? "true" : undefined}
                        className={cn(
                          "focus-visible:ring-ring hover:bg-muted/40 w-full cursor-pointer truncate rounded-md px-1.5 py-1 text-left font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none",
                          active ? "bg-muted/50 text-foreground" : "text-muted-foreground",
                        )}
                        title={file.path}
                      >
                        {name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    );
  },
);
CodeReviewPanel.displayName = "CodeReviewPanel";

export type { CodeReviewPanelProps };
export { CodeReviewPanel };
