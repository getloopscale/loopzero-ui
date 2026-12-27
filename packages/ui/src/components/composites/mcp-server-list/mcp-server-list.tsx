"use client";

import { Plus } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useMemo, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import {
  type MCPServer,
  MCPServerCard,
  type MCPServerStatus,
} from "../../primitives/mcp-server-card/index.js";

interface MCPServerListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  servers: MCPServer[];
  /** Heading of the list. `null` hides it. @default "MCP servers" */
  title?: ReactNode;
  onAdd?: () => void;
  onRestart?: (id: string) => void | Promise<void>;
  onDisconnect?: (id: string) => void | Promise<void>;
}

const STATUS_ORDER: MCPServerStatus[] = ["connected", "starting", "degraded", "disconnected"];

// The chips focus with an outline. The shadow token is `none`, and Tailwind puts it in the same
// box-shadow list as a ring, which voids both on the pressed chip.
const FILTER_LABEL = {
  connected: "mcpServerList.connected",
  starting: "mcpServerList.starting",
  degraded: "mcpServerList.degraded",
  disconnected: "mcpServerList.disconnected",
} as const satisfies Record<MCPServerStatus, MessageKey>;

/**
 * MCPServerList — grouped MCP server inventory with status filter chips.
 * Surfaces degraded/disconnected servers prominently so the user can act.
 */
const MCPServerList = forwardRef<HTMLDivElement, MCPServerListProps>(
  ({ className, servers, title, onAdd, onRestart, onDisconnect, ...props }, ref) => {
    const t = useLabels();
    const heading = title === undefined ? t("mcpServerList.title") : title;
    const [filter, setFilter] = useState<MCPServerStatus | null>(null);

    const counts = useMemo(() => {
      const result: Record<MCPServerStatus, number> = {
        connected: 0,
        starting: 0,
        degraded: 0,
        disconnected: 0,
      };
      for (const s of servers) result[s.status]++;
      return result;
    }, [servers]);

    const filtered = useMemo(
      () => (filter ? servers.filter((s) => s.status === filter) : servers),
      [servers, filter],
    );

    return (
      <section
        data-slot="mcp-server-list"
        ref={ref}
        className={cn("grid grid-cols-1 gap-3 [overflow-wrap:anywhere]", className)}
        aria-label={t("mcpServerList.title")}
        {...props}
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          {heading ? (
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
          ) : (
            <span />
          )}
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings its own box and legend */}
            <div
              role="group"
              aria-label={t("mcpServerList.filter")}
              hidden={servers.length === 0}
              className="border-border/60 bg-muted inline-flex max-w-full flex-wrap rounded-lg border p-0.5 [&[hidden]]:hidden"
            >
              <button
                type="button"
                onClick={() => setFilter(null)}
                aria-pressed={filter === null}
                className={cn(
                  "text-label min-h-6 rounded-md px-2.5 py-1 font-mono focus-visible:[outline:2px_solid_var(--ring)]",
                  filter === null ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                {t("mcpServerList.all", { total: servers.length })}
              </button>
              {STATUS_ORDER.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  aria-pressed={filter === status}
                  disabled={counts[status] === 0}
                  className={cn(
                    "text-label min-h-6 rounded-md px-2.5 py-1 font-mono uppercase focus-visible:[outline:2px_solid_var(--ring)]",
                    filter === status
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground",
                    "disabled:opacity-40",
                  )}
                >
                  {t(FILTER_LABEL[status], { total: counts[status] })}
                </button>
              ))}
            </div>
            {onAdd ? (
              <button
                type="button"
                onClick={onAdd}
                className="bg-foreground text-label text-background hover:bg-foreground/90 focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-6 items-center gap-1 rounded-md px-2.5 py-1 font-sans focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <Plus className="size-3.5 shrink-0" aria-hidden="true" /> {t("mcpServerList.add")}
              </button>
            ) : null}
          </div>
        </header>

        {filtered.length === 0 ? (
          <p
            role="status"
            className="border-border/60 bg-muted/30 text-body-sm text-muted-foreground rounded-xl border border-dashed px-4 py-8 text-center font-sans"
          >
            {t(servers.length === 0 ? "mcpServerList.empty" : "mcpServerList.noMatch")}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filtered.map((server) => (
              <MCPServerCard
                key={server.id}
                server={server}
                {...(onRestart ? { onRestart } : {})}
                {...(onDisconnect ? { onDisconnect } : {})}
              />
            ))}
          </div>
        )}
      </section>
    );
  },
);
MCPServerList.displayName = "MCPServerList";

export { MCPServerList };
