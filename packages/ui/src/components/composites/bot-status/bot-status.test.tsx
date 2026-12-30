import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotStatus } from "./bot-status.js";

describe("BotStatus", () => {
  it("announces what the bot is doing", () => {
    render(<BotStatus name="Scout" mood="waiting" detail="Approve the post" />);
    expect(screen.getByRole("status")).toHaveTextContent("Scout is waiting for you");
    expect(screen.getByRole("status")).toHaveTextContent("Approve the post");
  });

  it("says the activity, unless the bot failed", () => {
    const { rerender } = render(<BotStatus name="Scout" activity="email" />);
    expect(screen.getByRole("status")).toHaveTextContent("Scout is sending an email");
    rerender(<BotStatus name="Scout" activity="email" mood="error" />);
    expect(screen.getByRole("status")).toHaveTextContent("Scout ran into a problem");
  });

  it("takes the sentence from the app", () => {
    render(<BotStatus name="Scout" mood="thinking" labels={{ thinking: (n) => `${n} tänker` }} />);
    expect(screen.getByRole("status")).toHaveTextContent("Scout tänker");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotStatus name="Scout" mood="error" />);
  });

  it.each(["badge", "card"] as const)("says the same as a %s", (variant) => {
    render(
      <BotStatus variant={variant} name="Scout" mood="thinking" detail="Reading 12 sources" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/^Scout is thinking.*Reading 12 sources$/);
  });

  it("keeps the whole text of a badge within reach when it is cut", () => {
    render(<BotStatus variant="badge" name="Scout" mood="thinking" detail="Reading 12 sources" />);
    expect(screen.getByTitle("Scout is thinking · Reading 12 sources")).toBeInTheDocument();
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <BotStatus name="Scout" mood="waiting" />
      </I18nProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Scout väntar på dig");
  });
});
