import type { Story } from "@ladle/react";
import { CronJobCard } from "./cron-job-card.js";

export default { title: "Primitives / Agent / CronJobCard" };

export const States: Story = () => (
  <div className="grid max-w-xl gap-3">
    <CronJobCard
      job={{
        id: "j1",
        name: "Nightly type-check",
        schedule: "0 3 * * *",
        prompt: "Run pnpm typecheck and report any errors.",
        status: "idle",
        lastRun: "9h ago",
        nextRun: "in 15h",
        lastResult: "✓ no type errors",
      }}
      onRunNow={() => undefined}
      onToggle={() => undefined}
      onRemove={() => undefined}
    />
    <CronJobCard
      job={{
        id: "j2",
        name: "Dependency audit",
        schedule: "0 0 * * 1",
        prompt: "Check npm audit and summarise vulnerabilities.",
        status: "disabled",
        lastRun: "3d ago",
        lastResult: "2 moderate vulnerabilities",
      }}
      onToggle={() => undefined}
    />
    <CronJobCard
      job={{
        id: "j3",
        name: "Production health check",
        schedule: "*/15 * * * *",
        prompt: "Probe /healthz on production and alert on failure.",
        status: "idle",
        lastRun: "2m ago",
        nextRun: "in 13m",
      }}
    />
  </div>
);

export const RunningAndFailed: Story = () => (
  <div className="grid max-w-xl gap-3">
    <CronJobCard
      job={{
        id: "j4",
        name: "Index the documentation",
        schedule: "0 * * * *",
        prompt: "Read every page under docs/ and refresh the search index.",
        status: "running",
      }}
      onRunNow={() => Promise.reject(new Error("the job is already running"))}
    />
    <CronJobCard
      job={{
        id: "j5",
        name: "Weekly dependency review",
        schedule: "0 10 * * 1",
        prompt: "List outdated dependencies with security advisories.",
        status: "failed",
        lastRun: "Mon 10:00",
        lastResult: "Failed: npm registry timeout.",
      }}
      onRunNow={() => undefined}
    />
  </div>
);
