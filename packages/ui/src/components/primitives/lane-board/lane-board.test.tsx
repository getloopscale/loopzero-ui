import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { type Lane, LaneBoard } from "./lane-board.js";

const lanes: Lane[] = [
  {
    state: "started",
    cards: [{ id: "c1", title: "Plan refactor", description: "Break down" }],
  },
  {
    state: "blocked",
    cards: [{ id: "c2", title: "Wait API" }],
  },
  {
    state: "failed",
    cards: [],
  },
  {
    state: "finished",
    cards: [{ id: "c3", title: "Migrate auth" }],
  },
];

describe("LaneBoard", () => {
  it("renders all lane labels", () => {
    render(<LaneBoard lanes={lanes} />);
    expect(screen.getByText("Started")).toBeInTheDocument();
    expect(screen.getByText("Blocked")).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(screen.getByText("Finished")).toBeInTheDocument();
  });

  it("renders the cards in their lanes", () => {
    render(<LaneBoard lanes={lanes} />);
    expect(screen.getByText("Plan refactor")).toBeInTheDocument();
    expect(screen.getByText("Wait API")).toBeInTheDocument();
    expect(screen.getByText("Migrate auth")).toBeInTheDocument();
  });

  it("renders an optional title", () => {
    render(<LaneBoard title="Sprint board" lanes={lanes} />);
    expect(screen.getByText("Sprint board")).toBeInTheDocument();
  });

  it("renders lanes of the board's own, in the order given", () => {
    const cards = [{ id: "c1", title: "Login fails" }];
    render(
      <LaneBoard
        lanes={[
          { id: "triage", label: "To triage", cards },
          { id: "build", label: "In progress", tone: "primary", cards: [] },
          { state: "finished", cards: [] },
        ]}
      />,
    );
    const labels = screen.getAllByRole("banner").map((header) => header.firstChild?.textContent);
    expect(labels).toEqual(["To triage", "In progress", "Finished"]);
    expect(screen.getByText("In progress")).toHaveClass("text-primary");
    expect(screen.getByText("Login fails")).toBeInTheDocument();
  });
});

describe("LaneBoard empty and Swedish", () => {
  it("says when there are no lanes", () => {
    render(<LaneBoard lanes={[]} />);
    expect(screen.getByText("No lanes yet.")).toBeInTheDocument();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <LaneBoard lanes={lanes} />
      </I18nProvider>,
    );
    expect(screen.getByRole("region", { name: "Agenternas uppgiftstavla" })).toBeInTheDocument();
    expect(screen.getByText("Påbörjade")).toBeInTheDocument();
  });
});
