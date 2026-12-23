import { Brain, Folder, FolderOpen, User } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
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

const SCOPE_META: Record<MemoryScope, { label: string; icon: IconComponent; hint: string }> = {
  global: { label: "Global", icon: User, hint: "Applies to every project for this user." },
  project: {
    label: "Project",
    icon: FolderOpen,
    hint: "Versioned with the project. Shared by team.",
  },
  session: { label: "Session", icon: Folder, hint: "This session only. Wiped on exit." },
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
  (
    { className, layers, activeScope, onScopeChange, onContentChange, title = "Memory", ...props },
    ref,
  ) => {
    const active = layers.find((l) => l.scope === activeScope);
    const ActiveIcon = active ? SCOPE_META[active.scope].icon : Brain;
    return (
      <section
        data-slot="memory-editor"
        ref={ref}
        className={cn("border-border bg-card rounded-xl border", className)}
        {...props}
      >
        <header className="border-border/40 flex items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <Brain className="text-primary size-4" aria-hidden="true" />
            <h3 className="font-display text-title-md tracking-tight">{title}</h3>
          </div>
          <div className="border-border/60 bg-muted inline-flex items-center rounded-lg border p-0.5">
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
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1",
                    "text-label font-sans transition-colors",
                    "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3" />
                  {meta.label}
                </button>
              );
            })}
          </div>
        </header>

        {active ? (
          <>
            <div className="border-border/40 bg-muted/30 flex items-center justify-between gap-3 border-b px-4 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <ActiveIcon className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
                <span className="text-code-sm text-foreground truncate font-mono">
                  {active.path}
                </span>
                {active.modifiedAt ? (
                  <span className="text-label text-muted-foreground shrink-0 font-mono">
                    · {active.modifiedAt}
                  </span>
                ) : null}
              </div>
              <span className="text-label text-muted-foreground font-sans italic">
                {SCOPE_META[active.scope].hint}
              </span>
            </div>
            <textarea
              value={active.content}
              onChange={(e) => onContentChange(active.scope, e.target.value)}
              rows={12}
              className="text-code-md text-foreground placeholder:text-muted-foreground w-full resize-y bg-transparent px-4 py-3 font-mono focus:outline-none"
              placeholder={`# ${SCOPE_META[active.scope].label} notes\n\nWrite Markdown the agent should keep in context.`}
            />
          </>
        ) : null}
      </section>
    );
  },
);
MemoryEditor.displayName = "MemoryEditor";

export { MemoryEditor };
