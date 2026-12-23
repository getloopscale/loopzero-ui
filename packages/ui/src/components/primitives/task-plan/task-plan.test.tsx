import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { type PlanNode, TaskNode, TaskPlan } from "./task-plan.js";

const plan: PlanNode[] = [
  {
    id: "1",
    label: "Read codebase",
    status: "done",
    children: [{ id: "1.1", label: "Read package.json", status: "done" }],
  },
  { id: "2", label: "Run tests", status: "running", detail: "vitest --run" },
  { id: "3", label: "Update README", status: "pending" },
];

describe("TaskPlan", () => {
  it("renders all top-level nodes with labels", () => {
    render(<TaskPlan nodes={plan} />);
    expect(screen.getByText("Read codebase")).toBeInTheDocument();
    expect(screen.getByText("Run tests")).toBeInTheDocument();
    expect(screen.getByText("Update README")).toBeInTheDocument();
  });

  it("renders nested children", () => {
    render(<TaskPlan nodes={plan} />);
    expect(screen.getByText("Read package.json")).toBeInTheDocument();
  });

  it("renders detail when provided", () => {
    render(<TaskPlan nodes={plan} />);
    expect(screen.getByText("vitest --run")).toBeInTheDocument();
  });

  it("tells the status of each node in words", () => {
    render(<TaskPlan nodes={[{ id: "1", label: "Deploy", status: "failed" }]} />);
    expect(screen.getByRole("listitem")).toHaveTextContent("Failed: Deploy");
  });

  it("indents every nested level by the same step", () => {
    const leaf: PlanNode = { id: "c", label: "Leaf", status: "pending" };
    const middle: PlanNode = { id: "b", label: "Middle", status: "pending", children: [leaf] };
    render(<TaskPlan nodes={[{ id: "a", label: "Top", status: "pending", children: [middle] }]} />);
    const [, second, third] = screen.getAllByRole("listitem");
    expect(second?.style.marginLeft).toBe("1.25rem");
    expect(third?.style.marginLeft).toBe("1.25rem");
  });

  it("renders no list when the plan is empty", () => {
    render(<TaskPlan nodes={[]} />);
    expect(screen.getByText("no steps")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <TaskPlan nodes={plan} />
      </I18nProvider>,
    );
    expect(screen.getByText("1 av 3 klara")).toBeInTheDocument();
  });

  it("speaks Swedish in a node used on its own", () => {
    render(
      <I18nProvider locale="sv">
        <ul>
          <TaskNode node={{ id: "1", label: "Deploy", status: "done" }} />
        </ul>
      </I18nProvider>,
    );
    expect(screen.getByRole("listitem")).toHaveTextContent("Klar: Deploy");
  });
});
