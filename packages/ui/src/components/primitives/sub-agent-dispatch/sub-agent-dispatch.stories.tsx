import type { Story } from "@ladle/react";
import { SubAgentDispatch, type SubAgentRun } from "./sub-agent-dispatch.js";

export default { title: "Primitives / Agent / SubAgentDispatch" };

const RUNS: SubAgentRun[] = [
  {
    id: "1",
    agent: "researcher",
    task: "Find the latest Hanken Grotesk version and its OpenType features.",
    state: "running",
    duration: "12s",
    lastEvent: "fetching https://fonts.google.com/specimen/Hanken+Grotesk…",
  },
  {
    id: "2",
    agent: "code-reviewer",
    task: "Review the changes in scripts/build-registry.ts for SQL safety.",
    state: "completed",
    duration: "1m 04s",
    result: "No issues found. 47 lines reviewed, 0 blocking, 2 suggestions.",
  },
  {
    id: "3",
    agent: "deployer",
    task: "Roll back loopzero-api to v1.3.0 in production.",
    state: "failed",
    duration: "8s",
    result: "k8s cluster unreachable: connection refused at iad1-prod.",
  },
];

export const States: Story = () => (
  <div className="grid max-w-2xl gap-3">
    {RUNS.map((run) => (
      <SubAgentDispatch key={run.id} run={run} onCancel={() => undefined} />
    ))}
  </div>
);

export const OtherStates: Story = () => (
  <div className="grid max-w-2xl gap-3">
    <SubAgentDispatch
      run={{ id: "4", agent: "indexer", task: "Index docs/.", state: "spawning" }}
    />
    <SubAgentDispatch
      run={{ id: "5", agent: "translator", task: "Translate README.md.", state: "cancelled" }}
    />
  </div>
);

export const CancelFails: Story = () => (
  <div className="max-w-2xl">
    <SubAgentDispatch
      run={{ id: "6", agent: "researcher", task: "Read the changelog.", state: "running" }}
      onCancel={() => Promise.reject(new Error("the worker is gone"))}
    />
  </div>
);
