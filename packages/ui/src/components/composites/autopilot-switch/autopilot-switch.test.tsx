import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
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

  it("waits for the change and says why it did not hold", async () => {
    let fail = (_: Error) => {};
    render(
      <AutopilotSwitch
        checked={false}
        onCheckedChange={() =>
          new Promise<void>((_, reject) => {
            fail = reject;
          })
        }
      />,
    );
    await userEvent.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toBeDisabled();
    fail(new Error("Owner only"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Owner only");
    expect(screen.getByRole("switch")).toBeEnabled();
  });

  it("speaks the language of the provider when the failure brings no message", async () => {
    render(
      <I18nProvider locale="sv">
        <AutopilotSwitch checked onCheckedChange={() => Promise.reject(new Error())} />
      </I18nProvider>,
    );
    await userEvent.click(screen.getByRole("switch", { name: "Autopilot" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/^Inställningen ändrades inte$/);
  });
});
