import { AgentTimeline } from "@kit/components/composites/agent-timeline/agent-timeline.js";
import { ApprovalCard } from "@kit/components/composites/approval-card/approval-card.js";
import { BotStatus } from "@kit/components/composites/bot-status/index.js";
import {
  ChatMessageContent,
  ChatMessageRoot,
} from "@kit/components/composites/chat-message/chat-message.js";
import { TaskHeader } from "@kit/components/composites/task-header/index.js";
import { Button } from "@kit/components/primitives/button/index.js";
import { ChatThread } from "@kit/components/primitives/chat-thread/chat-thread.js";
import { ContextWindowBar } from "@kit/components/primitives/context-window-bar/context-window-bar.js";
import { CostMeter } from "@kit/components/primitives/cost-meter/cost-meter.js";
import { DiffViewer } from "@kit/components/primitives/diff-viewer/index.js";
import { ProgressChecklist } from "@kit/components/primitives/progress-checklist/progress-checklist.js";
import { RunStats } from "@kit/components/primitives/run-stats/run-stats.js";
import { SubAgentDispatch } from "@kit/components/primitives/sub-agent-dispatch/sub-agent-dispatch.js";
import type { AgentEvent } from "@kit/types/agent.js";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { type Phase, runAt } from "./run-state";

const STEP_MS = 1600;

const READ: AgentEvent[] = [
  { id: "read", type: "file_read", label: "Read migrations/", status: "success" },
  {
    id: "write",
    type: "file_write",
    label: "Write 0042_orders_index.sql",
    diff: { added: 2, removed: 0 },
    status: "success",
  },
  { id: "test", type: "command", label: "Run the migration on a copy", status: "success" },
];

/** One scripted run shown by many components at once. It waits until the visitor answers. */
export function LiveRun() {
  const [phase, setPhase] = useState<Phase>("waiting");
  const conversation = useRef<HTMLDivElement>(null);
  const run = runAt(phase);

  useEffect(() => {
    if (!run.next) return;
    const timer = window.setTimeout(() => setPhase(run.next as Phase), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [run.next]);

  const answer = (next: Phase) => {
    setPhase(next);
    // The buttons that had the focus are gone, so it moves to what replaced them.
    conversation.current?.focus({ preventScroll: true });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section
        ref={conversation}
        tabIndex={-1}
        aria-labelledby="live-run-title"
        className="border-border bg-card flex flex-col gap-4 rounded-xl border p-4 focus:outline-none sm:p-6 lg:min-h-[42rem]"
      >
        <TaskHeader
          title="Speed up the orders page"
          status={run.task}
          className="border-0 bg-transparent p-0"
        />
        <h3 id="live-run-title" className="sr-only">
          Conversation
        </h3>
        <ChatThread>
          <ChatMessageRoot from="user">
            <ChatMessageContent>
              The orders page takes four seconds to load. Find out why and fix it.
            </ChatMessageContent>
          </ChatMessageRoot>
          <ChatMessageRoot from="assistant">
            <ChatMessageContent variant="flat">
              The page reads every order to find the ones of a single customer. An index fixes that.
            </ChatMessageContent>
          </ChatMessageRoot>
          <AgentTimeline events={[...READ, ...run.events]} />
          {phase === "waiting" ? (
            <ApprovalCard
              severity="warning"
              title="Run this migration in production?"
              request="0042_orders_index.sql"
              description="It adds one index and does not lock the table."
              onApprove={() => answer("migrating")}
              onDeny={() => answer("denied")}
            />
          ) : null}
          {run.reply ? (
            <ChatMessageRoot from="assistant">
              <ChatMessageContent variant="flat">{run.reply}</ChatMessageContent>
            </ChatMessageRoot>
          ) : null}
        </ChatThread>
        {run.finished ? (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-4">
            <RunStats duration={run.duration} tokens={run.tokens} filesChanged={1} />
            <Button size="sm" variant="secondary" onClick={() => answer("waiting")}>
              <RotateCcw aria-hidden="true" />
              Start over
            </Button>
          </div>
        ) : null}
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-4">
        <BotStatus
          variant="card"
          name="Mason"
          face={{ shape: "round", color: "green" }}
          mood={run.mood}
          detail={run.detail}
        />
        <ProgressChecklist title="Progress" steps={run.steps} />
        <DiffViewer
          path="migrations/0042_orders_index.sql"
          stats={{ added: 2, removed: 0 }}
          hunks={[
            {
              id: "index",
              lines: [
                {
                  kind: "added",
                  newNumber: 1,
                  content: "CREATE INDEX CONCURRENTLY orders_customer",
                },
                { kind: "added", newNumber: 2, content: "  ON orders (customer_id);" },
              ],
            },
          ]}
        />
        <SubAgentDispatch run={run.reviewer} />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <CostMeter title="This run" cost={run.cost} budget={1} />
          <div className="border-border bg-card grid content-center rounded-xl border p-4">
            <ContextWindowBar label="Context" used={run.context} total={200_000} />
          </div>
        </div>
      </div>
    </div>
  );
}
