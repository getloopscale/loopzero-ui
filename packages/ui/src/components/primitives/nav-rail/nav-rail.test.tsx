import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Bot, ListChecks, Settings } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { NavRail } from "./nav-rail.js";

describe("NavRail", () => {
  it("marks the place on screen and opens another one", async () => {
    const onTasks = vi.fn();
    render(
      <NavRail aria-label="Places">
        <NavRail.Item icon={Bot} active>
          Bots
        </NavRail.Item>
        <NavRail.Item icon={ListChecks} onClick={onTasks}>
          Tasks
        </NavRail.Item>
      </NavRail>,
    );
    expect(screen.getByRole("button", { current: "page" })).toHaveAccessibleName("Bots");
    await userEvent.click(screen.getByRole("button", { name: "Tasks" }));
    expect(onTasks).toHaveBeenCalledOnce();
  });

  it("says how many things wait, and nothing when none does", () => {
    render(
      <NavRail aria-label="Places">
        <NavRail.Item icon={ListChecks} count={120} countLabel="120 waiting for you">
          Tasks
        </NavRail.Item>
        <NavRail.Item icon={Bot} count={0}>
          Bots
        </NavRail.Item>
      </NavRail>,
    );
    const tasks = screen.getByRole("button", { name: /Tasks/ });
    expect(tasks).toHaveAccessibleName(/120 waiting for you/);
    expect(tasks).toHaveTextContent("99+");
    expect(screen.getByRole("button", { name: "Bots" })).toHaveTextContent(/^Bots$/);
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <NavRail aria-label="Places" orientation="responsive">
        <NavRail.Item icon={Bot} active>
          Bots
        </NavRail.Item>
        <NavRail.Spacer />
        <NavRail.Item icon={Settings} count={1}>
          Settings
        </NavRail.Item>
      </NavRail>,
    );
  });
});
