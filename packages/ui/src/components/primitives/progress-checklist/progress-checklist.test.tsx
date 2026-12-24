import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import type { TaskStep } from "../../../types/task.js";
import { ProgressChecklist } from "./progress-checklist.js";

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

  it("keeps the progress of a step between 0 and 100", () => {
    render(
      <ProgressChecklist steps={[{ id: "1", label: "Copy", status: "running", progress: 1.4 }]} />,
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("says so when there are no steps", () => {
    render(<ProgressChecklist title="Progress" steps={[]} />);
    expect(screen.getByText("No steps yet.")).toBeInTheDocument();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <ProgressChecklist steps={steps} />
      </I18nProvider>,
    );
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Klar: Read files");
  });

  it("moves the fill of the running step without changing its width", () => {
    render(<ProgressChecklist steps={steps} />);
    const fill = screen.getByRole("progressbar").firstElementChild as HTMLElement;
    expect(fill.style.getPropertyValue("--bar-rest")).toBe("40%");
    expect(fill.style.width).toBe("");
  });
});
