import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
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
    await userEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }),
    );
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

  it("holds the row while an action runs and says in it why it failed", async () => {
    let fail = (_: Error) => {};
    render(
      <BotRoutineList
        routines={ROUTINES}
        onRun={() =>
          new Promise((_, reject) => {
            fail = reject;
          })
        }
      />,
    );
    const [first, second] = screen.getAllByRole("listitem") as [HTMLElement, HTMLElement];
    await userEvent.click(within(first).getByRole("button", { name: "Run now" }));
    expect(within(first).getByRole("button", { name: "Run now" })).toBeDisabled();
    expect(within(second).getByRole("button", { name: "Run now" })).toBeEnabled();
    fail(new Error("No credit left today"));
    expect(await within(first).findByRole("alert")).toHaveTextContent(
      "The routine did not start: No credit left today",
    );
    expect(within(first).getByRole("button", { name: "Run now" })).toBeEnabled();
  });

  it("names what failed when a pause or a removal does not hold", async () => {
    const refuse = () => Promise.reject(new Error("Offline"));
    render(<BotRoutineList routines={ROUTINES} onEnabledChange={refuse} onRemove={refuse} />);
    const [first] = screen.getAllByRole("listitem") as [HTMLElement];
    await userEvent.click(within(first).getByRole("button", { name: "Pause" }));
    expect(await within(first).findByRole("alert")).toHaveTextContent(
      "The routine was not changed: Offline",
    );
    await userEvent.click(within(first).getByRole("button", { name: "Remove" }));
    await userEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }),
    );
    await waitFor(() =>
      expect(within(screen.getByRole("alertdialog")).getByRole("alert")).toHaveTextContent(
        "The routine was not removed: Offline",
      ),
    );
  });

  it("tells the buttons of two lists apart when they hold the same routine", () => {
    render(
      <>
        <BotRoutineList routines={[{ ...ROUTINES[0], id: "a b" } as BotRoutine]} onRun={vi.fn()} />
        <BotRoutineList
          routines={[{ id: "a b", instruction: "Other", schedule: "Daily" }]}
          onRun={vi.fn()}
        />
      </>,
    );
    const [first, second] = screen.getAllByRole("button", { name: "Run now" });
    expect(first).toHaveAccessibleDescription("Send the numbers");
    expect(second).toHaveAccessibleDescription("Other");
  });

  it("keeps the focus in the list after a routine is removed", async () => {
    function Routines() {
      const [routines, setRoutines] = useState(ROUTINES);
      return (
        <BotRoutineList
          data-testid="routines"
          routines={routines}
          onRemove={(id) => setRoutines((all) => all.filter((one) => one.id !== id))}
        />
      );
    }
    render(<Routines />);
    await userEvent.click(screen.getAllByRole("button", { name: "Remove" })[0] as HTMLElement);
    await userEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }),
    );
    await waitFor(() => expect(screen.getByTestId("routines")).toHaveFocus());
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <BotRoutineList routines={ROUTINES} onRun={() => undefined} />
      </I18nProvider>,
    );
    expect(screen.getAllByRole("button", { name: "Kör nu" })).toHaveLength(2);
    expect(screen.getByText("Misslyckades")).toBeInTheDocument();
  });
});

describe("BotRoutineList before it has anything to show", () => {
  it("says it is loading, and not that the list is empty", () => {
    render(<BotRoutineList routines={[]} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("shows why it did not load and tries again", () => {
    const onRetry = vi.fn();
    render(<BotRoutineList routines={[]} error="The server did not answer" onRetry={onRetry} />);
    expect(screen.getByText("The server did not answer")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("BotRoutineList before a routine is removed", () => {
  it("asks first, naming the routine, and keeps it when the answer is no", async () => {
    const onRemove = vi.fn();
    render(<BotRoutineList routines={ROUTINES.slice(0, 1)} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    const dialog = screen.getByRole("alertdialog", { name: "Remove this routine?" });
    expect(dialog).toHaveTextContent("Send the numbers");
    fireEvent.click(within(dialog).getByRole("button", { name: "Keep it" }));
    expect(onRemove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    fireEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }),
    );
    expect(onRemove).toHaveBeenCalledWith("a");
  });
});
