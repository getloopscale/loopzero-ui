import { type LucideProps, MessageCircle, Power, Send, Settings, Webhook } from "lucide-react";
import type { ComponentType, HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { SlackIcon } from "./slack-icon.js";

export type ChannelPlatform = "telegram" | "discord" | "slack" | "whatsapp" | "webhook" | "mcp";

export type ChannelStatus = "disconnected" | "connecting" | "connected" | "error";

export interface Channel {
  id: string;
  name: string;
  platform: ChannelPlatform;
  status: ChannelStatus;
  description?: ReactNode;
  lastSeen?: string;
  messageCount?: number;
}

const PLATFORM_ICON: Record<ChannelPlatform, ComponentType<LucideProps>> = {
  telegram: Send,
  discord: MessageCircle,
  slack: SlackIcon,
  whatsapp: MessageCircle,
  webhook: Webhook,
  mcp: Webhook,
};

const PLATFORM_LABEL: Record<ChannelPlatform, string> = {
  telegram: "Telegram",
  discord: "Discord",
  slack: "Slack",
  whatsapp: "WhatsApp",
  webhook: "Webhook",
  mcp: "MCP",
};

const STATUS_CONFIG: Record<ChannelStatus, { label: string; class: string }> = {
  connected: { label: "Connected", class: "border-success/40 bg-success/15 text-success" },
  connecting: {
    label: "Connecting",
    class: "border-primary/40 bg-primary/15 text-primary animate-pulse",
  },
  disconnected: {
    label: "Disconnected",
    class: "border-muted-foreground/40 bg-muted/40 text-muted-foreground",
  },
  error: { label: "Error", class: "border-destructive/40 bg-destructive/15 text-destructive" },
};

/**
 * `onToggle` is omitted from the inherited DOM attributes on purpose.
 *
 * React 19's `@types/react` added `onToggle?: ToggleEventHandler<T>` to `HTMLAttributes`
 * for the HTML `toggle` event (`<details>`, popover). Our `onToggle` is a domain callback
 * taking `(id, enabled)`, which is not assignable to it, so extending the interface
 * unchanged fails to compile against React 19 — while the peer range already declares
 * `>=18.2.0 <20`. See getloopscale/loopzero-ui#45.
 *
 * Omitting rather than renaming: the domain name is the published API, and nothing can be
 * passing the DOM handler today because this declaration has always shadowed it.
 */
interface ChannelCardProps extends Omit<HTMLAttributes<HTMLElement>, "onToggle"> {
  channel: Channel;
  onConfigure?: (id: string) => void;
  onToggle?: (id: string, enabled: boolean) => void;
}

/**
 * ChannelCard — inbound gateway connection (Telegram, Discord, Slack, …)
 * showing its connection status, platform, and inline controls.
 *
 * EC absorbed: the toggle reflects the *current* status. "connected" implies
 * enabled (toggle off disconnects); "disconnected"/"error" implies disabled
 * (toggle on reconnects). "connecting" is a transient state — toggle is a
 * no-op (button disabled).
 */
const ChannelCard = forwardRef<HTMLElement, ChannelCardProps>(
  ({ className, channel, onConfigure, onToggle, ...props }, ref) => {
    const cfg = STATUS_CONFIG[channel.status];
    const Icon = PLATFORM_ICON[channel.platform];
    const enabled = channel.status === "connected";
    const togglePending = channel.status === "connecting";

    return (
      <article
        data-slot="channel-card"
        ref={ref}
        className={cn("border-border bg-card grid gap-3 rounded-xl border p-4", className)}
        aria-label={`Channel ${channel.name}`}
        {...props}
      >
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Icon className="text-primary size-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h4 className="text-body-sm text-foreground font-mono font-medium">{channel.name}</h4>
              <p className="text-label text-muted-foreground truncate font-mono">
                {PLATFORM_LABEL[channel.platform]}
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

        {channel.description ? (
          <p className="text-body-sm text-muted-foreground font-sans">{channel.description}</p>
        ) : null}

        {(channel.lastSeen !== undefined || channel.messageCount !== undefined) && (
          <dl className="text-label grid grid-cols-2 gap-2 font-mono">
            {channel.lastSeen !== undefined ? (
              <div>
                <dt className="text-muted-foreground tracking-wider uppercase">Last seen</dt>
                <dd className="text-foreground">{channel.lastSeen}</dd>
              </div>
            ) : null}
            {channel.messageCount !== undefined ? (
              <div>
                <dt className="text-muted-foreground tracking-wider uppercase">Messages</dt>
                <dd className="text-foreground">{channel.messageCount.toLocaleString()}</dd>
              </div>
            ) : null}
          </dl>
        )}

        <footer className="flex items-center justify-end gap-1.5">
          {onConfigure ? (
            <button
              type="button"
              onClick={() => onConfigure(channel.id)}
              className="border-border/60 bg-card text-label hover:bg-muted focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none"
            >
              <Settings className="size-3" /> Configure
            </button>
          ) : null}
          {onToggle ? (
            <button
              type="button"
              onClick={() => onToggle(channel.id, !enabled)}
              disabled={togglePending}
              aria-pressed={enabled}
              className={cn(
                "border-border/60 bg-card text-label hover:bg-muted focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono focus-visible:ring-2 focus-visible:outline-none",
                togglePending && "cursor-not-allowed opacity-60",
                enabled && "text-success",
              )}
            >
              <Power className="size-3" />
              {enabled ? "Disconnect" : "Connect"}
            </button>
          ) : null}
        </footer>
      </article>
    );
  },
);
ChannelCard.displayName = "ChannelCard";

export { ChannelCard };
