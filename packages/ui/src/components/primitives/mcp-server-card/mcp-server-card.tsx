import { Plug, RotateCcw, Server } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

export type MCPServerStatus = "connected" | "degraded" | "disconnected" | "starting";

export interface MCPServer {
  id: string;
  /** Friendly name, e.g. "postgres". */
  name: string;
  /** Transport endpoint (stdio command or URL). */
  endpoint: string;
  status: MCPServerStatus;
  /** Tools exposed by the server. */
  tools: string[];
  /** Optional resources exposed. */
  resources?: string[];
  /** Diagnostic message when degraded/disconnected. */
  message?: ReactNode;
  /** Auto-restart toggle hint. */
  autoRestart?: boolean;
}

const STATUS_CONFIG: Record<MCPServerStatus, { label: string; class: string }> = {
  connected: { label: "Connected", class: "border-success/40 bg-success/15 text-success" },
  starting: {
    label: "Starting",
    class: "border-primary/40 bg-primary/15 text-primary animate-pulse",
  },
  degraded: { label: "Degraded", class: "border-warning/40 bg-warning/15 text-warning" },
  disconnected: {
    label: "Disconnected",
    class: "border-destructive/40 bg-destructive/15 text-destructive",
  },
};

interface MCPServerCardProps extends HTMLAttributes<HTMLElement> {
  server: MCPServer;
  onRestart?: (id: string) => void;
  onDisconnect?: (id: string) => void;
}

/**
 * MCPServerCard — one MCP server entry showing connection status, the tools
 * it exposes, and inline controls (restart, disconnect).
 *
 * Pairs with claw-code's "degraded startup reporting" — failed servers can
 * still appear here with a recovery message.
 */
const MCPServerCard = forwardRef<HTMLElement, MCPServerCardProps>(
  ({ className, server, onRestart, onDisconnect, ...props }, ref) => {
    const cfg = STATUS_CONFIG[server.status];
    return (
      <article
        data-slot="mcp-server-card"
        ref={ref}
        className={cn("border-border bg-card grid gap-3 rounded-xl border p-4", className)}
        {...props}
      >
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Server className="text-primary size-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h4 className="text-body-sm text-foreground font-mono font-medium">{server.name}</h4>
              <p className="text-label text-muted-foreground truncate font-mono">
                {server.endpoint}
              </p>
            </div>
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5",
              "text-label font-mono tracking-wider uppercase",
              cfg.class,
            )}
          >
            {cfg.label}
          </span>
        </header>

        {server.message ? (
          <p className="border-warning/30 bg-warning/10 text-code-sm text-warning rounded-md border px-3 py-2 font-mono">
            {server.message}
          </p>
        ) : null}

        {server.tools.length > 0 ? (
          <div className="grid gap-1.5">
            <span className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
              {server.tools.length} tools
            </span>
            <div className="flex flex-wrap gap-1.5">
              {server.tools.map((tool) => (
                <span
                  key={tool}
                  className="bg-muted text-foreground text-label inline-flex items-center rounded-md px-2 py-0.5 font-mono"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {server.resources && server.resources.length > 0 ? (
          <div className="grid gap-1.5">
            <span className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
              {server.resources.length} resources
            </span>
            <div className="flex flex-wrap gap-1.5">
              {server.resources.map((r) => (
                <span
                  key={r}
                  className="bg-accent text-accent-foreground text-label inline-flex items-center rounded-md px-2 py-0.5 font-mono"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <footer className="flex items-center justify-end gap-1.5">
          {onRestart ? (
            <button
              type="button"
              onClick={() => onRestart(server.id)}
              className="border-border/60 bg-card text-label hover:bg-muted focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none"
            >
              <RotateCcw className="size-3" /> Restart
            </button>
          ) : null}
          {onDisconnect ? (
            <button
              type="button"
              onClick={() => onDisconnect(server.id)}
              className="border-border/60 bg-card text-label hover:bg-muted hover:text-destructive focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none"
            >
              <Plug className="size-3" /> Disconnect
            </button>
          ) : null}
        </footer>
      </article>
    );
  },
);
MCPServerCard.displayName = "MCPServerCard";

export { MCPServerCard };
