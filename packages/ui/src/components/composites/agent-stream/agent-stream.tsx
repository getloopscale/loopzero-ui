import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { LabelText } from "../../../lib/i18n/label-text.client.js";
import { Labelled } from "../../../lib/i18n/labelled.client.js";
import { LiveRegionProvider } from "../../../lib/live-region-context.js";
import type { IconComponent } from "../../../lib/types.js";
import type { UIMessage } from "../../../types/chat.js";
import { AgentErrorCard, type AgentErrorKind } from "../../primitives/agent-error-card/index.js";
import { AgentStreaming } from "../../primitives/agent-streaming/index.js";
import { ToolCallCard, type ToolCallStatus } from "../../primitives/tool-call-card/index.js";
import { ApprovalCard, type ApprovalSeverity } from "../approval-card/index.js";
import { ChatMessage } from "../chat-message/index.js";

/**
 * AgentStream — the canonical conversation surface for a code agent.
 *
 * Interleaves chat messages (user + assistant), tool invocations, approval
 * gates, errors, and the live streaming indicator. Mirrors how Claude Code
 * presents work to the user: conversation-centric, tool calls embedded,
 * approvals pause the flow inline, errors surface where they happen.
 *
 * Items are rendered in array order. The consumer fully controls the data;
 * AgentStream is a pure presentational composite over its child primitives.
 */

export interface ToolCallStreamItem {
  kind: "tool-call";
  id: string;
  tool: ReactNode;
  icon?: IconComponent;
  target?: ReactNode;
  status: ToolCallStatus;
  output?: ReactNode;
  defaultExpanded?: boolean;
  timestamp?: ReactNode;
}

interface ApprovalStreamItem {
  kind: "approval";
  id: string;
  severity?: ApprovalSeverity;
  title: ReactNode;
  request: ReactNode;
  description?: ReactNode;
  details?: ReactNode;
  onApprove?: () => void | Promise<void>;
  onDeny?: () => void | Promise<void>;
  onAlways?: () => void | Promise<void>;
}

interface ErrorStreamItem {
  kind: "error";
  id: string;
  errorKind?: AgentErrorKind;
  title: ReactNode;
  detail?: ReactNode;
  actions?: ReactNode;
  timestamp?: ReactNode;
}

interface StreamingStreamItem {
  kind: "streaming";
  id: string;
  model?: ReactNode;
  partial?: ReactNode;
}

export interface MessageStreamItem {
  kind: "message";
  id: string;
  message: UIMessage;
}

interface CustomStreamItem {
  kind: "custom";
  id: string;
  /** Arbitrary node — escape hatch for inline diff cards, etc. */
  node: ReactNode;
}

export type AgentStreamItem =
  | MessageStreamItem
  | ToolCallStreamItem
  | ApprovalStreamItem
  | ErrorStreamItem
  | StreamingStreamItem
  | CustomStreamItem;

interface AgentStreamProps extends HTMLAttributes<HTMLDivElement> {
  items: AgentStreamItem[];
  /** Shown when there are no items. Default "No activity yet."; `null` shows nothing. */
  emptyLabel?: ReactNode;
}

const AgentStream = forwardRef<HTMLDivElement, AgentStreamProps>(
  ({ className, items, emptyLabel, ...props }, ref) => {
    const empty = emptyLabel === undefined ? <LabelText id="agentStream.empty" /> : emptyLabel;
    return (
      // T4.1 (MF-4): AgentStream is the canonical live region for the stream
      // surface. Wrap children in LiveRegionProvider so nested AgentStreaming,
      // AgentErrorCard, AutoCompactNotice, Skeleton, etc. don't declare their
      // own aria-live (which would cause double announcements).
      <LiveRegionProvider value={true}>
        <Labelled
          as="div"
          labelId="agentStream.name"
          data-slot="agent-stream"
          ref={ref}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          // MEDIUM-001: explicit aria-atomic="false" so VoiceOver/macOS doesn't
          // reannounce the entire stream on each new item.
          aria-atomic="false"
          className={cn("flex flex-col gap-3", className)}
          {...props}
        >
          {items.length === 0 && empty !== null ? (
            <p className="text-body-sm text-muted-foreground py-8 text-center [overflow-wrap:anywhere]">
              {empty}
            </p>
          ) : null}
          {items.map((item) => {
            if (item.kind === "message")
              return <ChatMessage key={item.id} message={item.message} />;
            if (item.kind === "tool-call")
              return (
                <ToolCallCard
                  key={item.id}
                  tool={item.tool}
                  icon={item.icon}
                  target={item.target}
                  status={item.status}
                  output={item.output}
                  defaultExpanded={item.defaultExpanded}
                  timestamp={item.timestamp}
                />
              );
            if (item.kind === "approval")
              return (
                <ApprovalCard
                  key={item.id}
                  severity={item.severity}
                  title={item.title}
                  request={item.request}
                  description={item.description}
                  details={item.details}
                  onApprove={item.onApprove}
                  onDeny={item.onDeny}
                  onAlways={item.onAlways}
                />
              );
            if (item.kind === "error")
              return (
                <AgentErrorCard
                  key={item.id}
                  kind={item.errorKind}
                  title={item.title}
                  detail={item.detail}
                  actions={item.actions}
                  timestamp={item.timestamp}
                />
              );
            if (item.kind === "streaming")
              return <AgentStreaming key={item.id} model={item.model} partial={item.partial} />;
            if (item.kind === "custom")
              return (
                <div key={item.id} className="min-w-0">
                  {item.node}
                </div>
              );
            return null;
          })}
        </Labelled>
      </LiveRegionProvider>
    );
  },
);
AgentStream.displayName = "AgentStream";

export { AgentStream };
