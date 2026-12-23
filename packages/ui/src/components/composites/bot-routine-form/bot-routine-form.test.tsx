import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotRoutineForm } from "./bot-routine-form.js";

const instruction = () => screen.getByRole("textbox", { name: /What should the bot do/ });
const add = () => screen.getByRole("button", { name: "Add routine" });

async function pick(field: string, option: string) {
  fireEvent.keyDown(screen.getByRole("combobox", { name: field }), { key: "Enter" });
  await userEvent.click(await screen.findByRole("option", { name: option }));
}

describe("BotRoutineForm", () => {
  it("adds a weekly routine with its day, time and time zone, then clears the text", async () => {
    const onAdd = vi.fn();
    render(<BotRoutineForm defaultTimezone="Europe/Lisbon" onAdd={onAdd} />);
    await userEvent.type(instruction(), " Send the numbers ");
    await pick("How often", "Every week");
    await pick("Day", "Friday");
    fireEvent.change(screen.getByLabelText("Time"), { target: { value: "17:30" } });
    await userEvent.click(add());
    expect(onAdd).toHaveBeenCalledWith({
      instruction: "Send the numbers",
      schedule: { kind: "weekly", weekday: 5, time: "17:30" },
      timezone: "Europe/Lisbon",
    });
    expect(instruction()).toHaveValue("");
  });

  it("asks for no time when it runs every hour", async () => {
    const onAdd = vi.fn();
    render(<BotRoutineForm defaultTimezone="UTC" onAdd={onAdd} />);
    await userEvent.type(instruction(), "Check mail");
    await pick("How often", "Every hour");
    expect(screen.queryByLabelText("Time")).toBeNull();
    await userEvent.click(add());
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ schedule: { kind: "hourly" } }));
  });

  it("refuses a time zone that does not exist", async () => {
    render(<BotRoutineForm defaultTimezone="Mars/Base" onAdd={() => undefined} />);
    await userEvent.type(instruction(), "Check mail");
    expect(screen.getByRole("textbox", { name: "Time zone" })).toBeInvalid();
    expect(screen.getByRole("alert")).toHaveTextContent("not a time zone name");
    expect(add()).toBeDisabled();
  });

  it("keeps the text when adding fails", async () => {
    render(
      <BotRoutineForm
        defaultTimezone="UTC"
        onAdd={() => Promise.reject(new Error("Too many routines"))}
      />,
    );
    await userEvent.type(instruction(), "Check mail");
    await userEvent.click(add());
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many routines");
    expect(instruction()).toHaveValue("Check mail");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotRoutineForm defaultTimezone="UTC" onAdd={() => undefined} />);
  });

  it("adds a routine started by a link, with no time to fill", async () => {
    const onAddTriggered = vi.fn();
    render(
      <BotRoutineForm defaultTimezone="UTC" onAdd={vi.fn()} onAddTriggered={onAddTriggered} />,
    );
    await userEvent.type(instruction(), "Summarise the order");
    await pick("When should it run?", "When a link is called");
    expect(screen.queryByLabelText("Time")).toBeNull();
    expect(screen.queryByRole("textbox", { name: "Time zone" })).toBeNull();
    await userEvent.click(add());
    expect(onAddTriggered).toHaveBeenCalledExactlyOnceWith({
      instruction: "Summarise the order",
      trigger: { kind: "webhook" },
    });
  });

  it("adds a routine started by an event of the app", async () => {
    const onAdd = vi.fn();
    const onAddTriggered = vi.fn();
    render(
      <BotRoutineForm
        defaultTimezone="UTC"
        onAdd={onAdd}
        onAddTriggered={onAddTriggered}
        events={[
          { id: "pr", label: "A pull request opens" },
          { id: "mail", label: "An email arrives" },
        ]}
      />,
    );
    await userEvent.type(instruction(), "Review it");
    await pick("When should it run?", "When something happens");
    await pick("What happens", "An email arrives");
    await userEvent.click(add());
    expect(onAddTriggered).toHaveBeenCalledExactlyOnceWith({
      instruction: "Review it",
      trigger: { kind: "event", eventId: "mail" },
    });
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("asks what starts the routine only when the app can answer", () => {
    render(<BotRoutineForm defaultTimezone="UTC" onAdd={() => undefined} />);
    expect(screen.queryByRole("combobox", { name: "When should it run?" })).toBeNull();
  });

  it("ties the hint about the link to the choice it explains", async () => {
    render(<BotRoutineForm defaultTimezone="UTC" onAdd={vi.fn()} onAddTriggered={vi.fn()} />);
    await pick("When should it run?", "When a link is called");
    expect(
      screen.getByRole("combobox", { name: "When should it run?" }),
    ).toHaveAccessibleDescription("You get the link once the routine is added.");
  });

  it("says that the routine was added until the next one is written", async () => {
    render(<BotRoutineForm defaultTimezone="UTC" onAdd={() => undefined} />);
    await userEvent.type(instruction(), "Check mail");
    await userEvent.click(add());
    expect(await screen.findByText("Routine added")).toBeInTheDocument();
    await userEvent.type(instruction(), "x");
    expect(screen.queryByText("Routine added")).toBeNull();
  });

  it("speaks the language of the provider, down to the days", async () => {
    render(
      <I18nProvider locale="sv">
        <BotRoutineForm defaultTimezone="UTC" onAdd={() => undefined} />
      </I18nProvider>,
    );
    await pick("Hur ofta", "Varje vecka");
    expect(screen.getByRole("combobox", { name: "Dag" })).toHaveTextContent("måndag");
  });
});

describe("BotRoutineForm on a server in another time zone", () => {
  it("hydrates without a mismatch and shows the zone of the person", async () => {
    const zone = vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions");
    const at = (timeZone: string) =>
      zone.mockReturnValue({ timeZone } as Intl.ResolvedDateTimeFormatOptions);
    const app = <BotRoutineForm onAdd={() => {}} />;
    at("Etc/UTC");
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = renderToString(app);
    at("America/Sao_Paulo");
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const root = await act(async () => hydrateRoot(host, app));
    expect(errors).not.toHaveBeenCalled();
    expect(within(host).getByDisplayValue("America/Sao_Paulo")).toBeInTheDocument();
    act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
  });
});
