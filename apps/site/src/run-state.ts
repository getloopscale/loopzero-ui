import type { SubAgentRun } from "@kit/components/primitives/sub-agent-dispatch/sub-agent-dispatch.js";
import type { BotFaceMood } from "@kit/lib/bot-face/drawing.js";
import type { AgentEvent } from "@kit/types/agent.js";
import type { TaskStatus, TaskStep } from "@kit/types/task.js";

export type Phase = "waiting" | "migrating" | "measuring" | "done" | "denied";

export interface RunState {
  task: TaskStatus;
  mood: BotFaceMood;
  detail: string;
  events: AgentEvent[];
  steps: TaskStep[];
  reviewer: SubAgentRun;
  cost: number;
  context: number;
  /** The phase that follows by itself. Without one, the run stays where it is. */
  next?: Phase;
  finished?: boolean;
  reply?: string;
  duration?: string;
  tokens?: string;
}

const steps = (run: TaskStep["status"], measure: TaskStep["status"]): TaskStep[] => [
  { id: "find", label: "Find the slow query", status: "done" },
  { id: "write", label: "Write the migration", status: "done" },
  { id: "run", label: "Run it in production", status: run },
  { id: "measure", label: "Measure the page again", status: measure },
];

const reviewer: SubAgentRun = {
  id: "reviewer",
  agent: "reviewer",
  task: "Check that the migration is safe to run.",
  state: "completed",
  duration: "9s",
  result: "The index is built without blocking writes.",
};

const migrate = (status: AgentEvent["status"]): AgentEvent => ({
  id: "migrate",
  type: "command",
  label: "Run the migration in production",
  status,
});

const measure = (status: AgentEvent["status"]): AgentEvent => ({
  id: "measure",
  type: "command",
  label: "Load the orders page",
  status,
});

const RUN: Record<Phase, RunState> = {
  waiting: {
    task: "permission_required",
    mood: "waiting",
    detail: "Run the migration in production?",
    events: [],
    steps: steps("pending", "pending"),
    reviewer,
    cost: 0.18,
    context: 41_200,
  },
  migrating: {
    task: "running",
    mood: "writing",
    detail: "Building the index",
    events: [migrate("running")],
    steps: steps("running", "pending"),
    reviewer,
    cost: 0.21,
    context: 44_800,
    next: "measuring",
  },
  measuring: {
    task: "verifying",
    mood: "thinking",
    detail: "Loading the page again",
    events: [migrate("success"), measure("running")],
    steps: steps("done", "running"),
    reviewer,
    cost: 0.24,
    context: 47_900,
    next: "done",
  },
  done: {
    task: "completed",
    mood: "happy",
    detail: "The orders page is fast again",
    events: [migrate("success"), measure("success")],
    steps: steps("done", "done"),
    reviewer,
    cost: 0.26,
    context: 49_300,
    finished: true,
    reply: "Done. The orders page now loads in 180 ms.",
    duration: "48s",
    tokens: "49.3k",
  },
  denied: {
    task: "idle",
    mood: "idle",
    detail: "Production was not changed",
    events: [],
    steps: steps("skipped", "skipped"),
    reviewer,
    cost: 0.19,
    context: 41_900,
    finished: true,
    reply: "I left production as it is. The migration file stays in the branch for you to review.",
    duration: "31s",
    tokens: "41.9k",
  },
};

export const runAt = (phase: Phase): RunState => RUN[phase];
