import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TaskStep } from "../../../types/task.js";
import { ProgressChecklist } from "./progress-checklist.js";

import { expectNoA11yViolations } from "../../../test/a11y.js";
const steps: TaskStep[] = [
  { id: "1", label: "Read files", status: "done" },
  { id: "2", label: "Apply diff", status: "running", progress: 0.6 },
  { id: "3", label: "Run tests", status: "pending" },
];

describe("ProgressChecklist", () => {
  it("renders title and all steps", () => {
    render(<ProgressChecklist title="Progress" steps={steps} />);
    expect(screen.getByRole("heading", { name: "Progress" })).toBeInTheDocument();
    expect(screen.getByText("Read files")).toBeInTheDocument();
    expect(screen.getByText("Apply diff")).toBeInTheDocument();
    expect(screen.getByText("Run tests")).toBeInTheDocument();
  });

  it("renders without a title", () => {
    render(<ProgressChecklist steps={steps} />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<ProgressChecklist title="Progress" steps={steps} />);
  });

  it("names the status of each step and marks the current one", () => {
    render(<ProgressChecklist steps={steps} />);
    const [done, running, pending] = screen.getAllByRole("listitem");
    expect(done).toHaveTextContent("Done: Read files");
    expect(running).toHaveTextContent("In progress: Apply diff");
    expect(pending).toHaveTextContent("Pending: Run tests");
    expect(running).toHaveAttribute("aria-current", "step");
    expect(done).not.toHaveAttribute("aria-current");
  });

  it("reports the progress of the running step", () => {
    render(<ProgressChecklist steps={steps} />);
    expect(screen.getByRole("progressbar", { name: "Apply diff" })).toHaveAttribute(
      "aria-valuenow",
      "60",
    );
  });

  it("takes translated status words", () => {
    render(<ProgressChecklist steps={steps} statusLabels={{ done: "Fertig" }} />);
    const [done, running] = screen.getAllByRole("listitem");
    expect(done).toHaveTextContent("Fertig: Read files");
    expect(running).toHaveTextContent("In progress: Apply diff");
  });
});
