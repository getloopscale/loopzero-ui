import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotStatus } from "./bot-status.js";

describe("BotStatus", () => {
  it("announces what the bot is doing", () => {
    render(<BotStatus name="Scout" mood="waiting" detail="Approve the post" />);
    expect(screen.getByRole("status")).toHaveTextContent("Scout is waiting for you");
    expect(screen.getByRole("status")).toHaveTextContent("Approve the post");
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
});
