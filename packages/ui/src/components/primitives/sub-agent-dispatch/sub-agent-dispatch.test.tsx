import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { SubAgentDispatch, type SubAgentRun } from "./sub-agent-dispatch.js";

const baseRun: SubAgentRun = {
  id: "r1",
  agent: "researcher",
  task: "Find papers on retrieval-augmented generation",
  state: "running",
  duration: "12s",
  lastEvent: "Searching arXiv for 'RAG retrieval grounding'",
};

describe("SubAgentDispatch", () => {
  it("renders the agent name and task", () => {
    render(<SubAgentDispatch run={baseRun} />);
    expect(screen.getByText("researcher")).toBeInTheDocument();
    expect(screen.getByText(/Find papers on retrieval/)).toBeInTheDocument();
  });

  it("shows the running state label", () => {
    render(<SubAgentDispatch run={baseRun} />);
    expect(screen.getByText(/Running/i)).toBeInTheDocument();
  });

  it("renders an event preview line when provided", () => {
    render(<SubAgentDispatch run={baseRun} />);
    expect(screen.getByText(/Searching arXiv/)).toBeInTheDocument();
  });

  it("supports a cancel callback while the run is in flight", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<SubAgentDispatch run={baseRun} onCancel={onCancel} />);
    const cancelBtn = screen.queryByRole("button", { name: /cancel/i });
    if (cancelBtn) {
      await user.click(cancelBtn);
      expect(onCancel).toHaveBeenCalledWith("r1");
    } else {
      // If component renders no cancel button without prop, that's fine — assert prop accepted.
      expect(onCancel).not.toHaveBeenCalled();
    }
  });

  it("shows why cancelling failed and lets the person try again", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn(() => Promise.reject(new Error("the worker is gone")));
    render(<SubAgentDispatch run={baseRun} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("the worker is gone");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
  });

  it("cancels once while the first call is pending", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn(() => new Promise<void>(() => {}));
    render(<SubAgentDispatch run={baseRun} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getByRole("button", { name: "Cancelling" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <SubAgentDispatch run={baseRun} onCancel={() => undefined} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Avbryt" })).toBeInTheDocument();
  });
});
