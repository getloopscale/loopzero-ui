import { Settings2 } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { LabelText } from "../../../lib/i18n/label-text.client.js";
import type { IconComponent } from "../../../lib/types.js";
import { ToolRow } from "./tool-row.client.js";

export type ToolEnablement = "enabled" | "ask" | "denied";

export interface ToolEntry {
  id: string;
  name: string;
  description?: ReactNode;
  icon?: IconComponent;
  enablement?: ToolEnablement;
  /**
   * Source of the tool: built-in, plugin/skill, or MCP server name.
   */
  source?: string;
  /** Optional badge text (e.g. "destructive", "experimental"). */
  badge?: ReactNode;
}

interface ToolsListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onChange"> {
  tools: ToolEntry[];
  /** Title above the list. `null` hides it. @default "Tools" */
  title?: ReactNode;
  /**
   * Fires when the consumer toggles a tool's enablement state.
   * Cycle: enabled → ask → denied → enabled. Without it the state is plain text.
   */
  onEnablementChange?: (id: string, next: ToolEnablement) => void | Promise<void>;
}

/**
 * ToolsList — surface every tool the agent could call, with its enablement
 * state. Click the chip to cycle: Allowed → Ask → Denied.
 */
const ToolsList = forwardRef<HTMLDivElement, ToolsListProps>(
  ({ className, tools, title, onEnablementChange, ...props }, ref) => {
    const heading = title === undefined ? <LabelText id="toolsList.title" /> : title;
    return (
      <section
        data-slot="tools-list"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        {heading ? (
          <header className="border-border/40 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-4 py-3">
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
            {tools.length > 0 ? (
              <span className="text-label text-muted-foreground font-mono">
                <LabelText id="toolsList.count" params={{ count: tools.length }} />
              </span>
            ) : null}
          </header>
        ) : null}
        <ul className="divide-border/30 divide-y">
          {tools.map(({ icon: Icon = Settings2, ...tool }) => (
            <ToolRow
              key={tool.id}
              tool={tool}
              icon={<Icon className="size-4" aria-hidden="true" />}
              {...(onEnablementChange ? { onEnablementChange } : {})}
            />
          ))}
          {tools.length === 0 ? (
            <li className="text-body-sm text-muted-foreground px-4 py-8 text-center font-sans">
              <LabelText id="toolsList.empty" />
            </li>
          ) : null}
        </ul>
      </section>
    );
  },
);
ToolsList.displayName = "ToolsList";

export { ToolsList };
