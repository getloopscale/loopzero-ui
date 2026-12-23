"use client";

import { Search } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useMemo, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { type Skill, SkillCard, type SkillState } from "../../primitives/skill-card/index.js";

interface SkillsListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
  skills: Skill[];
  title?: ReactNode;
  /** If true, shows a search input above the grid. */
  searchable?: boolean;
  onToggle?: (id: string, next: SkillState) => void;
}

/**
 * SkillsList — grid of SkillCards with optional search + source filter chips.
 * Pairs with claw-code's `claw skills` inventory but visual.
 */
const SkillsList = forwardRef<HTMLDivElement, SkillsListProps>(
  ({ className, skills, title = "Skills", searchable = true, onToggle, ...props }, ref) => {
    const [q, setQ] = useState("");
    const filtered = useMemo(() => {
      if (!q.trim()) return skills;
      const needle = q.toLowerCase();
      return skills.filter((s) => {
        const hay = [
          s.name,
          typeof s.description === "string" ? s.description : "",
          ...(s.triggers ?? []),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(needle);
      });
    }, [skills, q]);

    return (
      <section
        data-slot="skills-list"
        ref={ref}
        className={cn("grid gap-3", className)}
        aria-label="Available skills"
        {...props}
      >
        {title || searchable ? (
          <header className="flex flex-wrap items-center justify-between gap-3">
            {title ? (
              <h3 className="font-display text-title-md tracking-tight">{title}</h3>
            ) : (
              <span />
            )}
            {searchable ? (
              <div className="relative">
                <Search
                  className="text-muted-foreground absolute top-1/2 left-2 size-3.5 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Filter skills…"
                  aria-label="Filter skills"
                  className="border-input bg-card text-code-sm text-foreground focus-visible:ring-ring h-8 w-56 rounded-md border pr-2 pl-7 font-mono focus-visible:ring-2 focus-visible:outline-none"
                />
              </div>
            ) : null}
          </header>
        ) : null}
        {filtered.length === 0 ? (
          <p className="border-border/60 bg-muted/30 text-body-sm text-muted-foreground rounded-xl border border-dashed px-4 py-8 text-center font-sans">
            No skills match {q ? `"${q}"` : "the current filter"}.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filtered.map((skill) => (
              <SkillCard key={skill.id} skill={skill} {...(onToggle ? { onToggle } : {})} />
            ))}
          </div>
        )}
      </section>
    );
  },
);
SkillsList.displayName = "SkillsList";

export { SkillsList };
