import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { type HookEventEntry, HookEventLog } from "./hook-event-log.js";

const events: HookEventEntry[] = [
  {
    id: "e1",
    event: "PreToolUse",
    matcher: "Bash",
    command: "echo before",
    result: "ok",
    timestamp: "12:42",
  },
  {
    id: "e2",
    event: "PreToolUse",
    matcher: "Bash",
    command: "block",
    result: "blocked",
    timestamp: "12:43",
    output: "policy denied rm -rf",
  },
];

describe("HookEventLog", () => {
  it("renders the default title and event count", () => {
    render(<HookEventLog events={events} />);
    expect(screen.getByRole("heading", { name: /Hook log/i })).toBeInTheDocument();
    expect(screen.getByText(/2 events/)).toBeInTheDocument();
  });

  it("renders each event command and timestamp", () => {
    render(<HookEventLog events={events} />);
    expect(screen.getByText("echo before")).toBeInTheDocument();
    expect(screen.getByText("block")).toBeInTheDocument();
    expect(screen.getByText("12:42")).toBeInTheDocument();
    expect(screen.getByText("12:43")).toBeInTheDocument();
  });

  it("renders blocked output snippet when provided", () => {
    render(<HookEventLog events={events} />);
    expect(screen.getByText(/policy denied/)).toBeInTheDocument();
  });
});

describe("HookEventLog access", () => {
  it("says each result in words", () => {
    render(<HookEventLog events={events} />);
    expect(screen.getByText("Succeeded")).toBeInTheDocument();
    expect(screen.getByText("Blocked")).toBeInTheDocument();
  });

  it("lets the keyboard reach a long output", async () => {
    const user = userEvent.setup();
    render(<HookEventLog events={events} />);
    await user.tab();
    expect(screen.getByRole("region", { name: "Output of block" })).toHaveFocus();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <HookEventLog events={[]} />
      </I18nProvider>,
    );
    expect(screen.getByRole("heading", { name: "Hooklogg" })).toBeInTheDocument();
    expect(screen.getByText("Inga hookar har körts än.")).toBeInTheDocument();
  });
});
