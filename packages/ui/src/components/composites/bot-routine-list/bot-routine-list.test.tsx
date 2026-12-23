import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { type BotRoutine, BotRoutineList } from "./bot-routine-list.js";

const ROUTINES: BotRoutine[] = [
  { id: "a", instruction: "Send the numbers", schedule: "Every Monday" },
  {
    id: "b",
    instruction: "Check competitors",
    schedule: "Every day",
    enabled: false,
    lastRun: { state: "failed", error: "No credit left" },
  },
];

describe("BotRoutineList", () => {
  it("runs, pauses, resumes and removes the routine of its row", async () => {
    const onRun = vi.fn();
    const onEnabledChange = vi.fn();
    const onRemove = vi.fn();
    render(
      <BotRoutineList
        routines={ROUTINES}
        onRun={onRun}
        onEnabledChange={onEnabledChange}
        onRemove={onRemove}
      />,
    );
    const [first, second] = screen.getAllByRole("listitem") as [HTMLElement, HTMLElement];
    await userEvent.click(within(first).getByRole("button", { name: "Run now" }));
    expect(onRun).toHaveBeenCalledWith("a");
    await userEvent.click(within(first).getByRole("button", { name: "Pause" }));
    expect(onEnabledChange).toHaveBeenLastCalledWith("a", false);
    await userEvent.click(within(second).getByRole("button", { name: "Resume" }));
    expect(onEnabledChange).toHaveBeenLastCalledWith("b", true);
    await userEvent.click(within(second).getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledWith("b");
  });

  it("tells which routine each button belongs to", () => {
    render(<BotRoutineList routines={ROUTINES} onRun={() => undefined} />);
    expect(screen.getAllByRole("button", { name: "Run now" })[1]).toHaveAccessibleDescription(
      "Check competitors",
    );
  });

  it("shows why the last run failed", () => {
    render(<BotRoutineList routines={ROUTINES} />);
    expect(screen.getByText("No credit left")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("holds only the buttons of the pending routine", () => {
    render(<BotRoutineList routines={ROUTINES} onRun={() => undefined} pendingId="a" />);
    const [first, second] = screen.getAllByRole("button", { name: "Run now" });
    expect(first).toBeDisabled();
    expect(second).toBeEnabled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <BotRoutineList routines={ROUTINES} onRun={() => undefined} onRemove={() => undefined} />,
    );
  });

  it("shows the link of a routine that a call starts", () => {
    render(
      <BotRoutineList
        routines={[
          {
            id: "order",
            instruction: "Summarise the order",
            schedule: "When a link is called",
            startsOn: "webhook",
            webhookUrl: "https://example.com/hooks/order",
          },
        ]}
      />,
    );
    expect(screen.getByText("https://example.com/hooks/order")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy the link", description: "Summarise the order" }),
    ).toBeInTheDocument();
  });
});
