import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { AutopilotSwitch } from "./autopilot-switch.js";

describe("AutopilotSwitch", () => {
  it("is a switch named by its label and described by its consequence", async () => {
    const onCheckedChange = vi.fn();
    render(
      <AutopilotSwitch
        checked={false}
        onCheckedChange={onCheckedChange}
        description="Everything waits for you."
      />,
    );
    const control = screen.getByRole("switch", { name: "Autopilot" });
    expect(control).toHaveAccessibleDescription("Everything waits for you.");
    await userEvent.click(control);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("announces why a change did not hold", () => {
    render(<AutopilotSwitch checked onCheckedChange={() => undefined} error="Owner only" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Owner only");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<AutopilotSwitch checked onCheckedChange={() => undefined} />);
  });
});
