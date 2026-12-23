import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotMessage } from "./bot-message.js";

const message = {
  id: "m1",
  role: "assistant" as const,
  parts: [{ type: "text" as const, text: "Signups grew" }],
};

describe("BotMessage", () => {
  it("signs the message and says what made the bot speak", async () => {
    const { rerender } = render(<BotMessage name="Gauge" time="09:00" message={message} />);
    expect(screen.getByText("Gauge")).toBeInTheDocument();
    expect(await screen.findByText("Signups grew")).toBeInTheDocument();
    rerender(
      <BotMessage name="Gauge" origin={{ kind: "routine", name: "Monday" }} message={message} />,
    );
    expect(screen.getByText("Routine: Monday")).toBeInTheDocument();
    rerender(<BotMessage name="Gauge" origin={{ kind: "bot", name: "Scout" }} message={message} />);
    expect(screen.getByText("Asked by Scout")).toBeInTheDocument();
  });

  it("moves the face only while the message has a mood", () => {
    const { container, rerender } = render(<BotMessage name="Gauge" message={message} />);
    const face = () => container.querySelector('[data-slot="bot-face"]');
    expect(face()).toHaveAttribute("data-still");
    rerender(<BotMessage name="Gauge" mood="writing" message={message} />);
    expect(face()).not.toHaveAttribute("data-still");
    expect(face()).toHaveAttribute("data-mood", "writing");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotMessage name="Gauge" message={message} />);
  });
});
