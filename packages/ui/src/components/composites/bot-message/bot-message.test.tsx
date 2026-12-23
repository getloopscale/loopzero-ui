import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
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

  it("draws no empty bubble before the first words arrive", () => {
    const { container } = render(
      <BotMessage
        variant="bubble"
        name="Gauge"
        mood="thinking"
        message={{ ...message, parts: [{ type: "text", text: "" }] }}
      />,
    );
    expect(screen.getByText("Gauge")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="chat-message"]')).toBeNull();
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <BotMessage name="Gauge" origin={{ kind: "bot", name: "Scout" }} message={message} />
      </I18nProvider>,
    );
    expect(screen.getByText("På uppdrag av Scout")).toBeInTheDocument();
  });
});
