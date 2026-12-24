"use client";

import { AlertCircle, ChevronsUpDown, CircleSlash, GitBranch } from "lucide-react";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * ProjectSwitcher — sidebar header for a code agent app.
 *
 * Shows the active workspace (folder name) + branch + status dot + a tiny
 * `ChevronsUpDown` hint when clickable. Used in Sidebar.Header to anchor the
 * current project context for the session list below.
 *
 *   <Sidebar.Header className="p-0">
 *     <ProjectSwitcher
 *       workspace="acme-web"
 *       branch="claude/alignment-grid"
 *       status="running"
 *       onClick={openProjectPicker}
 *     />
 *   </Sidebar.Header>
 *
 * If `onClick` is omitted, renders as a static `<div>` (no chevron, not focusable).
 */

export type ProjectStatus = "idle" | "running" | "error" | "offline";

// Each status has its own shape, so it does not depend on color.
const STATUS_MARK: Record<ProjectStatus, ReactNode> = {
  idle: <span className="border-muted-foreground size-2 rounded-full border" />,
  running: <span className="bg-success size-2 animate-pulse rounded-full" />,
  error: <AlertCircle className="text-destructive size-3" aria-hidden="true" />,
  offline: <CircleSlash className="text-muted-foreground size-3" aria-hidden="true" />,
};

const STATUS_LABEL = {
  idle: "projectSwitcher.idle",
  running: "projectSwitcher.running",
  error: "projectSwitcher.error",
  offline: "projectSwitcher.offline",
} as const satisfies Record<ProjectStatus, MessageKey>;

const tooltip = (node: ReactNode) => (typeof node === "string" ? node : undefined);

interface ProjectSwitcherProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children"> {
  /** Workspace / folder name (e.g. "acme-web"). */
  workspace: ReactNode;
  /** Optional git branch. Renders inline with a GitBranch icon. */
  branch?: ReactNode;
  /** Optional status dot. Defaults to "idle". */
  status?: ProjectStatus;
  /** Brand letter / icon shown in the brand tile. Default: first char of workspace if string. */
  brand?: ReactNode;
}

const ProjectSwitcher = forwardRef<HTMLButtonElement, ProjectSwitcherProps>(
  ({ className, workspace, branch, status = "idle", brand, onClick, disabled, ...props }, ref) => {
    const t = useLabels();
    const statusLabel = t(STATUS_LABEL[status]);
    const isInteractive = !!onClick;
    const inferredBrand =
      brand ?? (typeof workspace === "string" ? workspace.charAt(0).toUpperCase() : "·");
    const content = (
      <>
        <span
          className="bg-primary font-display text-primary-foreground grid size-8 shrink-0 place-items-center rounded-lg font-semibold"
          aria-hidden="true"
        >
          {inferredBrand}
        </span>
        <span className="grid min-w-0 flex-1 text-left">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="font-display text-title-md truncate" title={tooltip(workspace)}>
              {workspace}
            </span>
            <span
              className="inline-flex shrink-0"
              aria-label={statusLabel}
              title={statusLabel}
              role="img"
            >
              {STATUS_MARK[status]}
            </span>
          </span>
          {branch ? (
            <span className="text-label text-muted-foreground mt-0.5 flex min-w-0 items-center gap-1 font-mono">
              <GitBranch className="size-3 shrink-0" aria-hidden="true" />
              <span className="min-w-0 truncate" title={tooltip(branch)}>
                {branch}
              </span>
            </span>
          ) : null}
        </span>
        {isInteractive ? (
          <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
        ) : null}
      </>
    );

    if (!isInteractive) {
      return (
        <div
          {...(props as HTMLAttributes<HTMLElement>)}
          data-slot="project-switcher"
          className={cn(
            "text-card-foreground flex w-full items-center gap-3 px-5 py-3",
            disabled && "opacity-50",
            className,
          )}
          aria-disabled={disabled || undefined}
        >
          {content}
        </div>
      );
    }

    return (
      <button
        data-slot="project-switcher"
        ref={ref}
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "text-card-foreground flex w-full items-center gap-3 px-5 py-3",
          "hover:bg-muted/40 transition-colors",
          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {content}
      </button>
    );
  },
);
ProjectSwitcher.displayName = "ProjectSwitcher";

export { ProjectSwitcher };
