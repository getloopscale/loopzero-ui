"use client";

import { Search } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useMemo, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { type Skill, SkillCard, type SkillState } from "../../primitives/skill-card/index.js";

interface SkillsListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
  skills: Skill[];
  /** Heading of the list. `null` hides it. @default "Skills" */
  title?: ReactNode;
  /** If true, shows a search input above the grid. */
  searchable?: boolean;
  onToggle?: (id: string, next: SkillState) => void | Promise<void>;
}

/**
 * SkillsList — grid of SkillCards with optional search + source filter chips.
 * Pairs with claw-code's `claw skills` inventory but visual.
 */
const SkillsList = forwardRef<HTMLDivElement, SkillsListProps>(
  ({ className, skills, title, searchable = true, onToggle, ...props }, ref) => {
    const t = useLabels();
    const heading = title === undefined ? t("skillsList.title") : title;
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
        className={cn("grid grid-cols-1 gap-3 [overflow-wrap:anywhere]", className)}
        aria-label={t("skillsList.name")}
        {...props}
      >
        {heading || searchable ? (
          <header className="flex flex-wrap items-center justify-between gap-3">
            {heading ? (
              <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
            ) : (
              <span />
            )}
            {searchable ? (
              <div className="relative w-full sm:w-56">
                <Search
                  className="text-muted-foreground absolute top-1/2 left-2 size-3.5 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("skillsList.filterPlaceholder")}
                  aria-label={t("skillsList.filter")}
                  className="border-muted-foreground/75 bg-card text-code-sm text-foreground focus-visible:ring-ring h-8 w-full rounded-md border pr-2 pl-7 font-mono focus-visible:ring-2 focus-visible:outline-none"
                />
              </div>
            ) : null}
          </header>
        ) : null}
        {filtered.length === 0 ? (
          <p
            role="status"
            className="border-border/60 bg-muted/30 text-body-sm text-muted-foreground rounded-xl border border-dashed px-4 py-8 text-center font-sans"
          >
            {skills.length === 0 ? t("skillsList.empty") : t("skillsList.noMatch", { query: q })}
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
