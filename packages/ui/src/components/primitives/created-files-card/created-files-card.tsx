import { Cloud, File, Folder, SquarePen } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { LabelText } from "../../../lib/i18n/label-text.client.js";
import { safeHref } from "../../../lib/safe-href.js";
import type { IconComponent } from "../../../lib/types.js";

export interface CreatedFile {
  id: string;
  name: string;
  /** Optional size for display, e.g. "42 KB". */
  size?: string;
  /** Icon override. */
  icon?: IconComponent;
  /** Optional destination metadata (e.g. "Google Drive · /Reports"). */
  destination?: ReactNode;
  /** Optional URL to open the file. */
  href?: string;
  /** Lines added (shown as `+N` when present — used by the `edited` variant). */
  additions?: number;
  /** Lines removed (shown as `-N` when present — used by the `edited` variant). */
  deletions?: number;
}

interface CreatedFilesCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Default: "Files created", or "Edited N files" for the `edited` variant. */
  title?: ReactNode;
  files: CreatedFile[];
  /**
   * `created` (default) — files produced by a task (Cloud icon, "Files created").
   * `edited` — files a coding agent changed (SquarePen icon, "Edited N files", per-file +/-).
   */
  variant?: "created" | "edited";
  /**
   * Optional CTA shown at the bottom (e.g. "Move to Google Drive", or Review / Undo actions
   * for the `edited` variant).
   */
  cta?: ReactNode;
  /**
   * Where to render the `cta`. `footer` (default) — a bottom row; `header` — inline on the
   * title row (right-aligned), for a compact coding-agent edited-files card.
   */
  ctaPlacement?: "header" | "footer";
  /**
   * Optional aggregate line/removed counts shown next to the title (edited variant), e.g.
   * `+6 -3` summing every changed file.
   */
  headerAggregate?: { additions: number; deletions: number };
}

/**
 * CreatedFilesCard — surfaces files produced by a completed task.
 *
 * From WIREMOCKS §2: each file is a card-like row with icon + name + destination.
 * Used as social proof of delivery in Task Completed views.
 */
const CreatedFilesCard = forwardRef<HTMLElement, CreatedFilesCardProps>(
  (
    {
      className,
      title,
      variant = "created",
      files,
      cta,
      ctaPlacement = "footer",
      headerAggregate,
      ...props
    },
    ref,
  ) => {
    const edited = variant === "edited";
    const HeaderIcon = edited ? SquarePen : Cloud;
    const resolvedTitle =
      title ??
      (edited ? (
        <LabelText id="createdFilesCard.edited" params={{ count: files.length }} />
      ) : (
        <LabelText id="createdFilesCard.created" />
      ));
    return (
      <section
        data-slot="created-files-card"
        data-variant={variant}
        ref={ref}
        className={cn(
          "rounded-xl border p-4",
          edited ? "border-border/40 bg-card/60" : "border-border bg-card",
          className,
        )}
        {...props}
      >
        <header className="mb-3 flex flex-wrap items-center gap-2">
          <HeaderIcon className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          <h3 className="font-display text-title-md min-w-0 tracking-tight [overflow-wrap:anywhere]">
            {resolvedTitle}
          </h3>
          {headerAggregate ? (
            <span className="text-code-sm shrink-0 font-mono">
              <span className="text-success">+{headerAggregate.additions}</span>{" "}
              <span className="text-destructive">-{headerAggregate.deletions}</span>
            </span>
          ) : null}
          {cta && ctaPlacement === "header" ? <span className="ml-auto">{cta}</span> : null}
        </header>
        {files.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">
            <LabelText id="createdFilesCard.empty" />
          </p>
        ) : null}
        <ul className="grid gap-2">
          {files.map((file) => {
            const Icon = file.icon ?? File;
            const href = safeHref(file.href);
            const RowTag = href ? "a" : "div";
            return (
              <li key={file.id} className="min-w-0">
                <RowTag
                  href={href}
                  target={href ? "_blank" : undefined}
                  rel={href ? "noreferrer" : undefined}
                  className={cn(
                    "border-border/40 bg-card flex items-center gap-3 rounded-md border px-3 py-2",
                    href &&
                      "hover:border-primary/40 hover:bg-muted focus-visible:ring-ring transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  )}
                >
                  <Icon className="text-muted-foreground size-5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-code-md text-foreground truncate font-mono"
                      title={file.name}
                    >
                      {file.name}
                    </p>
                    {file.destination ? (
                      <p className="text-body-sm text-muted-foreground flex items-center gap-1">
                        <Folder className="size-3 shrink-0" aria-hidden="true" />
                        <span
                          className="min-w-0 truncate"
                          title={
                            typeof file.destination === "string" ? file.destination : undefined
                          }
                        >
                          {file.destination}
                        </span>
                      </p>
                    ) : null}
                  </div>
                  {file.additions != null || file.deletions != null ? (
                    <span className="text-code-sm shrink-0 font-mono">
                      {file.additions != null ? (
                        <span className="text-success">+{file.additions}</span>
                      ) : null}{" "}
                      {file.deletions != null ? (
                        <span className="text-destructive">-{file.deletions}</span>
                      ) : null}
                    </span>
                  ) : null}
                  {file.size ? (
                    <span
                      className="text-code-sm text-muted-foreground max-w-[40%] shrink-0 truncate font-mono"
                      title={file.size}
                    >
                      {file.size}
                    </span>
                  ) : null}
                </RowTag>
              </li>
            );
          })}
        </ul>
        {cta && ctaPlacement !== "header" ? (
          <div className="mt-3 flex flex-wrap justify-end gap-2">{cta}</div>
        ) : null}
      </section>
    );
  },
);
CreatedFilesCard.displayName = "CreatedFilesCard";

export { CreatedFilesCard };
