"use client";

import { Folder, FolderOpen, NotebookText, User } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";

export type MemoryScope = "global" | "project" | "session";

export interface MemoryLayer {
  scope: MemoryScope;
  /** File path on disk for transparency. */
  path: string;
  /** Markdown content. */
  content: string;
  /** Last modified label, e.g. "2m ago". */
  modifiedAt?: string;
}

interface MemoryEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  layers: MemoryLayer[];
  /** Currently active layer for editing. */
  activeScope: MemoryScope;
  onScopeChange: (scope: MemoryScope) => void;
  onContentChange: (scope: MemoryScope, next: string) => void;
  /** Heading of the editor. @default "Memory" */
  title?: ReactNode;
}

const SCOPE_META: Record<
  MemoryScope,
  { label: MessageKey; icon: IconComponent; hint: MessageKey }
> = {
  global: { label: "memoryEditor.global", icon: User, hint: "memoryEditor.globalHint" },
  project: { label: "memoryEditor.project", icon: FolderOpen, hint: "memoryEditor.projectHint" },
  session: { label: "memoryEditor.session", icon: Folder, hint: "memoryEditor.sessionHint" },
};

/**
 * MemoryEditor — three-layer Markdown memory editor (global / project /
 * session) mirroring Claude Code's CLAUDE.md hierarchy.
 *
 * Each scope keeps its own file. Switching scopes via tab updates which
 * layer is being edited. Path is shown explicitly so users know where the
 * content lives on disk.
 */
const MemoryEditor = forwardRef<HTMLDivElement, MemoryEditorProps>(
  ({ className, layers, activeScope, onScopeChange, onContentChange, title, ...props }, ref) => {
    const t = useLabels();
    const hintId = useId();
    const active = layers.find((l) => l.scope === activeScope);
    const ActiveIcon = active ? SCOPE_META[active.scope].icon : NotebookText;
    return (
      <section
        data-slot="memory-editor"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <NotebookText className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-title-md min-w-0 tracking-tight">
              {title === undefined ? t("memoryEditor.title") : title}
            </h3>
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings its own box and legend */}
          <div
            role="group"
            aria-label={t("memoryEditor.scope")}
            className="border-border bg-muted inline-flex max-w-full flex-wrap items-center rounded-lg border p-0.5"
          >
            {(["global", "project", "session"] as const).map((scope) => {
              const meta = SCOPE_META[scope];
              const Icon = meta.icon;
              const isActive = scope === activeScope;
              return (
                <button
                  key={scope}
                  type="button"
                  onClick={() => onScopeChange(scope)}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex min-h-6 items-center gap-1.5 rounded-md px-2.5 py-1",
                    "text-label font-sans transition-colors",
                    // An outline, since the `none` shadow token voids a ring on the pressed button.
                    "focus-visible:[outline:2px_solid_var(--ring)]",
                    isActive
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  {t(meta.label)}
                </button>
              );
            })}
          </div>
        </header>

        {active ? (
          <>
            <div className="border-border bg-muted/30 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-4 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <ActiveIcon
                  className="text-muted-foreground size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-code-sm text-foreground min-w-0 font-mono">
                  {active.path}
                </span>
                {active.modifiedAt ? (
                  <span className="text-label text-muted-foreground min-w-0">
                    {active.modifiedAt}
                  </span>
                ) : null}
              </div>
              <span id={hintId} className="text-label text-muted-foreground font-sans italic">
                {t(SCOPE_META[active.scope].hint)}
              </span>
            </div>
            <textarea
              value={active.content}
              onChange={(e) => onContentChange(active.scope, e.target.value)}
              rows={12}
              className="text-code-md text-foreground placeholder:text-muted-foreground focus-visible:ring-ring block w-full resize-y rounded-b-xl bg-transparent px-4 py-3 font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-inset"
              aria-label={t("memoryEditor.name", { scope: t(SCOPE_META[active.scope].label) })}
              aria-describedby={hintId}
              placeholder={t("memoryEditor.placeholder", {
                scope: t(SCOPE_META[active.scope].label),
              })}
            />
          </>
        ) : (
          <p className="text-body-sm text-muted-foreground px-4 py-8 text-center font-sans">
            {t("memoryEditor.empty")}
          </p>
        )}
      </section>
    );
  },
);
MemoryEditor.displayName = "MemoryEditor";

export { MemoryEditor };
