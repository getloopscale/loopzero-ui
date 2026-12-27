"use client";

import { Plug, RotateCcw, Server } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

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

const STATUS_CONFIG: Record<MCPServerStatus, { label: MessageKey; class: string }> = {
  connected: { label: "mcpServerCard.connected", class: "border-success/40 text-success" },
  starting: { label: "mcpServerCard.starting", class: "border-info/40 text-info" },
  degraded: { label: "mcpServerCard.degraded", class: "border-warning/40 text-warning" },
  disconnected: {
    label: "mcpServerCard.disconnected",
    class: "border-destructive/40 text-destructive",
  },
};

interface MCPServerCardProps extends HTMLAttributes<HTMLElement> {
  server: MCPServer;
  onRestart?: (id: string) => void | Promise<void>;
  onDisconnect?: (id: string) => void | Promise<void>;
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
    const t = useLabels();
    const nameId = useId();
    const { pending, error, run } = useAsyncAction();
    const cfg = STATUS_CONFIG[server.status];
    const canDisconnect = onDisconnect !== undefined && server.status !== "disconnected";
    return (
      <article
        data-slot="mcp-server-card"
        ref={ref}
        className={cn(
          "border-border bg-card grid grid-cols-1 content-start gap-3 rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-1 basis-40 items-center gap-2">
            <Server className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h4 id={nameId} className="text-body-sm text-foreground font-mono font-medium">
                {server.name}
              </h4>
              <p className="text-label text-muted-foreground font-mono">{server.endpoint}</p>
            </div>
          </div>
          <span
            className={cn(
              "bg-card inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5",
              "text-label font-mono tracking-wider uppercase",
              cfg.class,
            )}
          >
            {server.status === "starting" ? (
              <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-current" />
            ) : null}
            {t(cfg.label)}
          </span>
        </header>

        {server.message ? (
          <p
            className={cn(
              "text-body-sm",
              server.status === "disconnected" ? "text-destructive" : "text-warning",
            )}
          >
            {server.message}
          </p>
        ) : null}

        {server.tools.length > 0 ? (
          <div className="grid gap-1.5">
            <span className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
              {t("mcpServerCard.tools", { count: server.tools.length })}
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
              {t("mcpServerCard.resources", { count: server.resources.length })}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {server.resources.map((r) => (
                <span
                  key={r}
                  className="bg-muted text-foreground text-label inline-flex items-center rounded-md px-2 py-0.5 font-mono"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
            {t("cardAction.failed", { reason: error })}
          </p>
        ) : null}

        {onRestart || canDisconnect ? (
          <footer className="flex flex-wrap items-center justify-end gap-1.5">
            {onRestart ? (
              <button
                type="button"
                onClick={() => run(() => onRestart(server.id))}
                aria-describedby={nameId}
                aria-disabled={pending || undefined}
                className="border-border/60 bg-card text-label hover:bg-muted focus-visible:ring-ring inline-flex min-h-6 items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
              >
                <RotateCcw className="size-3 shrink-0" aria-hidden="true" />{" "}
                {t("mcpServerCard.restart")}
              </button>
            ) : null}
            {canDisconnect ? (
              <button
                type="button"
                onClick={() => run(() => onDisconnect(server.id))}
                aria-describedby={nameId}
                aria-disabled={pending || undefined}
                className="border-border/60 bg-card text-label hover:bg-muted hover:text-destructive focus-visible:ring-ring inline-flex min-h-6 items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
              >
                <Plug className="size-3 shrink-0" aria-hidden="true" />{" "}
                {t("mcpServerCard.disconnect")}
              </button>
            ) : null}
          </footer>
        ) : null}
      </article>
    );
  },
);
MCPServerCard.displayName = "MCPServerCard";

export { MCPServerCard };
