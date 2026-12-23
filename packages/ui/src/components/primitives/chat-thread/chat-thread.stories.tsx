import type { Story } from "@ladle/react";
import { useEffect, useState } from "react";
import { ChatMessage } from "../../composites/chat-message/chat-message.js";
import { Button } from "../button/button.js";
import { ChatThread } from "./chat-thread.js";

export default { title: "Primitives / Chat / ChatThread" };

export const Default: Story = () => (
  <ChatThread className="max-w-2xl">
    <ChatMessage
      message={{
        id: "u1",
        role: "user",
        parts: [{ type: "text", text: "What's the status of the deploy?" }],
      }}
    />
    <ChatMessage
      message={{
        id: "a1",
        role: "assistant",
        parts: [{ type: "text", text: "Build is running. Should be live in ~12s." }],
      }}
    />
    <ChatMessage
      message={{
        id: "u2",
        role: "user",
        parts: [{ type: "text", text: "Cool. Show me logs." }],
      }}
    />
    <ChatMessage
      message={{
        id: "a2",
        role: "assistant",
        parts: [{ type: "text", text: "Opening the build log stream now." }],
      }}
    />
  </ChatThread>
);

const ANSWER = [
  "I read the last forty deploys and grouped the failures by cause.",
  "**Migrations** fail first. They run in the same step as the build, so a slow table lock takes the whole deploy down with it.",
  "```ts\nawait migrate({ timeout: 30_000 });\nawait release();\n```",
  "**Health checks** come second. The service answers before its cache is warm, and the first requests time out.",
  "- Run migrations in their own step.\n- Wait for the cache before reporting healthy.\n- Keep the old version until the new one has served for a minute.",
  "I can open a pull request with the first two changes. The third one needs a decision about cost.",
].join("\n\n");

const text = (id: string, role: "user" | "assistant", body: string) => (
  <ChatMessage key={id} message={{ id, role, parts: [{ type: "text", text: body }] }} />
);

function history(count: number) {
  return Array.from({ length: count }, (_, i) =>
    i % 2 === 0
      ? text(`m${i}`, "user", `Question ${i / 2 + 1}: what changed since yesterday?`)
      : text(
          `m${i}`,
          "assistant",
          `Answer ${(i + 1) / 2}. ${ANSWER.slice(0, 80 + ((i * 97) % 400))}`,
        ),
  );
}

function StreamingThread({ virtualized, earlier }: { virtualized?: boolean; earlier: number }) {
  const [turns, setTurns] = useState(0);
  const [written, setWritten] = useState(ANSWER.length);
  useEffect(() => {
    if (written >= ANSWER.length) return;
    const timer = setTimeout(() => setWritten((n) => n + 12), 30);
    return () => clearTimeout(timer);
  }, [written]);

  return (
    <div className="grid max-w-2xl gap-3">
      <ChatThread stickToBottom virtualized={virtualized} className="h-96">
        {history(earlier)}
        {Array.from({ length: turns }, (_, turn) => [
          text(`q${turn}`, "user", "Why do our deploys fail?"),
          text(`a${turn}`, "assistant", turn === turns - 1 ? ANSWER.slice(0, written) : ANSWER),
        ])}
      </ChatThread>
      <Button
        disabled={written < ANSWER.length}
        onClick={() => {
          setTurns((n) => n + 1);
          setWritten(0);
        }}
      >
        Ask again
      </Button>
    </div>
  );
}

export const StickToBottom: Story = () => <StreamingThread earlier={6} />;

export const Virtualized: Story = () => <StreamingThread virtualized earlier={2000} />;
