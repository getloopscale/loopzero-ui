import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { UIMessage } from "../../../types/chat.js";
import { ChatMessage } from "./chat-message.js";

/**
 * The steering part of AI SDK 7, as `ai@7.1.7` declares it in `dist/index-*.d.ts`
 * (`SteeringMessageUIPart`, read 2026-12-16). Written out so `tsc` checks that a message
 * holding one is assignable to this package's `UIMessage` without an adapter.
 */
type AiSdk7SteeringMessageUIPart = {
  type: "steering-message";
  id: string;
  parts: Array<{ type: "text"; text: string } | { type: "file"; mediaType: string; url: string }>;
};

describe("ChatMessage with an AI SDK 7 steering part", () => {
  it("renders the text the user sent to steer the run", async () => {
    const steering: AiSdk7SteeringMessageUIPart = {
      type: "steering-message",
      id: "s1",
      parts: [{ type: "text", text: "Use the staging database instead" }],
    };
    const message: UIMessage = {
      id: "m1",
      role: "assistant",
      parts: [{ type: "text", text: "Working on it." }, steering],
    };
    render(<ChatMessage message={message} />);
    expect(await screen.findByText("Use the staging database instead")).toBeInTheDocument();
  });
});
