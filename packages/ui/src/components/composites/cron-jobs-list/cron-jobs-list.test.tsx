import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import type { CronJob } from "../../primitives/cron-job-card/index.js";
import { CronJobsList } from "./cron-jobs-list.js";

const jobs: CronJob[] = [
  {
    id: "j1",
    name: "Build",
    schedule: "0 * * * *",
    prompt: "run build",
    status: "idle",
  },
  {
    id: "j2",
    name: "Deploy",
    schedule: "0 6 * * *",
    prompt: "deploy",
    status: "running",
  },
];

describe("CronJobsList", () => {
  it("renders all jobs and the job count", () => {
    render(<CronJobsList jobs={jobs} />);
    expect(screen.getByText("Build")).toBeInTheDocument();
    expect(screen.getByText("Deploy")).toBeInTheDocument();
    expect(screen.getByText(/2 jobs/)).toBeInTheDocument();
  });

  it("singularizes job count when only one job", () => {
    render(<CronJobsList jobs={[jobs[0] as CronJob]} />);
    expect(screen.getByText(/1 job\b/)).toBeInTheDocument();
  });

  it("fires onAdd when the new job button is clicked", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<CronJobsList jobs={jobs} onAdd={onAdd} />);
    await user.click(screen.getByRole("button", { name: /New job/ }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

describe("CronJobsList in Swedish", () => {
  it("translates its name, count and empty text", () => {
    const { rerender } = render(
      <I18nProvider locale="sv">
        <CronJobsList jobs={jobs} />
      </I18nProvider>,
    );
    expect(screen.getByRole("region", { name: "Agentens schemalagda jobb" })).toBeInTheDocument();
    expect(screen.getByText(`${jobs.length} jobb`)).toBeInTheDocument();

    rerender(
      <I18nProvider locale="sv">
        <CronJobsList jobs={[]} />
      </I18nProvider>,
    );
    expect(screen.queryByText("0 jobb")).not.toBeInTheDocument();
    expect(screen.getByText("Inga schemalagda jobb än.")).toBeInTheDocument();
  });
});
