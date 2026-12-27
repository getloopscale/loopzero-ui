import { Ban, Check, CircleAlert, Clock, type LucideIcon, Pin } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * SessionListItem — single row in the sidebar's Sessions list for a code agent
 * app. Richer than the generic `Sidebar.Item`: shows a status dot, the agent
 * mode last used (chat/code/infra), and a relative timestamp.
 *
 *   <SessionListItem
 *     title="Build the alignment grid demo"
 *     status="running"
 *     mode="code"
 *     timestamp="2m ago"
 *     active
 *     onClick={() => navigate(`/session/${id}`)}
 *   />
 *
 * The status mark has a shape per agent run state, so it does not depend on color, and it animates
 * while running. A pinned session keeps its status mark, before the title.
 */

export type SessionRunStatus = "running" | "queued" | "completed" | "failed" | "cancelled";
export type SessionMode = "chat" | "code" | "infra";

/** `running` has no icon: it is the one filled dot. */
const STATUS: Record<SessionRunStatus, { key: MessageKey; icon?: LucideIcon; className: string }> =
  {
    running: { key: "sessionListItem.running", className: "bg-success animate-pulse" },
    queued: { key: "sessionListItem.queued", icon: Clock, className: "text-warning" },
    completed: {
      key: "sessionListItem.completed",
      icon: Check,
      className: "text-muted-foreground",
    },
    failed: { key: "sessionListItem.failed", icon: CircleAlert, className: "text-destructive" },
    cancelled: { key: "sessionListItem.cancelled", icon: Ban, className: "text-muted-foreground" },
  };

const MODE_KEY = {
  chat: "sessionListItem.chat",
  code: "sessionListItem.code",
  infra: "sessionListItem.infra",
} as const satisfies Record<SessionMode, MessageKey>;

const MODE_CLASS: Record<SessionMode, string> = {
  chat: "bg-muted text-muted-foreground",
  code: "bg-muted text-muted-foreground",
  infra: "bg-muted text-muted-foreground",
};

function StatusMark({ status, label }: { status: SessionRunStatus; label: string }) {
  const { icon: Icon, className } = STATUS[status];
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="grid size-3.5 shrink-0 place-items-center"
    >
      {Icon ? (
        <Icon aria-hidden="true" className={cn("size-3.5", className)} />
      ) : (
        <span className={cn("size-2 rounded-full", className)} />
      )}
    </span>
  );
}

interface SessionListItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children" | "title"> {
  /** Session title (truncated). */
  title: ReactNode;
  /** Agent run state. Drives the status dot. Omit for sessions with no run-state model. */
  status?: SessionRunStatus;
  /** Whether this session is pinned — shows a pin indicator in the leading column. */
  pinned?: boolean;
  /** Last mode the user was viewing this session in. Optional pill. */
  mode?: SessionMode;
  /** Relative timestamp string ("2m ago", "yesterday"). */
  timestamp?: ReactNode;
  /** Optional unread count (pending agent events, new outputs). */
  unread?: number;
  /** Whether this is the currently selected session. */
  active?: boolean;
}

const SessionListItem = forwardRef<HTMLButtonElement, SessionListItemProps>(
  (
    {
      className,
      title,
      status,
      pinned,
      mode,
      timestamp,
      unread,
      active,
      onClick,
      disabled,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const mark = status ? <StatusMark status={status} label={t(STATUS[status].key)} /> : null;
    return (
      <button
        data-slot="session-list-item"
        ref={ref}
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-current={active ? "true" : undefined}
        className={cn(
          "group grid w-full grid-cols-[auto_1fr_auto] items-center gap-2 rounded-md px-2 py-2 text-left",
          "duration-base ease-out-soft transition-colors",
          active
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {pinned ? (
          <Pin
            className="text-muted-foreground size-3.5 shrink-0"
            aria-label={t("sessionListItem.pinned")}
            role="img"
          />
        ) : (
          (mark ?? <span aria-hidden="true" />)
        )}
        <span className="grid min-w-0">
          <span className="flex min-w-0 items-center gap-1.5">
            {pinned ? mark : null}
            <span
              className="text-body-sm truncate font-medium"
              title={typeof title === "string" ? title : undefined}
            >
              {title}
            </span>
          </span>
          {(mode || timestamp) && (
            <span className="text-label text-muted-foreground mt-0.5 flex items-center gap-1.5 font-mono">
              {mode ? (
                <span
                  className={cn(
                    "text-label-caps inline-flex h-3.5 shrink-0 items-center rounded px-1 font-medium tracking-wider uppercase",
                    MODE_CLASS[mode],
                  )}
                >
                  {t(MODE_KEY[mode])}
                </span>
              ) : null}
              {timestamp ? <span className="truncate">{timestamp}</span> : null}
            </span>
          )}
        </span>
        {unread && unread > 0 ? (
          <span className="bg-primary text-label text-primary-foreground relative inline-flex min-w-[1.25rem] shrink-0 items-center justify-center rounded-full px-1.5 font-mono tabular-nums">
            <span aria-hidden="true">{unread > 99 ? "99+" : unread}</span>
            <span className="sr-only">{t("sessionListItem.unread", { count: unread })}</span>
          </span>
        ) : null}
      </button>
    );
  },
);
SessionListItem.displayName = "SessionListItem";

export { SessionListItem };
