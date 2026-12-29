import type { Story } from "@ladle/react";
import { CopyIcon, RefreshCcwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import type { UIMessage } from "../../../types/chat.js";
import { ChatMessage } from "./chat-message.js";
import { ChatMessageAction, ChatMessageActions } from "./chat-message-actions.js";
import {
  ChatMessageBranch,
  ChatMessageBranchContent,
  ChatMessageBranchNext,
  ChatMessageBranchPage,
  ChatMessageBranchPrevious,
  ChatMessageBranchSelector,
} from "./chat-message-branch.js";
import { ChatMessageResponse } from "./chat-message-response.js";
import { ChatMessageToolbar } from "./chat-message-toolbar.js";

export const UserPlainText: Story = () => {
  const msg: UIMessage = {
    id: "1",
    role: "user",
    parts: [{ type: "text", text: "Which files are in this project?" }],
  };
  return <ChatMessage message={msg} />;
};

export const AssistantMarkdownGFM: Story = () => {
  const msg: UIMessage = {
    id: "2",
    role: "assistant",
    parts: [
      {
        type: "text",
        text: `## Files

The project has **3 main files**:

- \`src/index.ts\`
- \`src/server.ts\`
- \`README.md\`

| File | Lines | Type |
|---|---|---|
| index.ts | 142 | source |
| server.ts | 89 | source |
| README.md | 38 | docs |

> ~~Dates~~ Versions follow SemVer.

[Full documentation](https://example.com)`,
      },
    ],
  };
  return <ChatMessage message={msg} />;
};

export const AssistantWithCodeBlock: Story = () => {
  const msg: UIMessage = {
    id: "3",
    role: "assistant",
    parts: [
      {
        type: "text",
        text: `Here it is in TypeScript:

\`\`\`typescript
export function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

const result = greet("world");
console.log(result);
\`\`\`

And the same in Python:

\`\`\`python
def greet(name: str) -> str:
    return f"Hello, {name}!"

print(greet("world"))
\`\`\``,
      },
    ],
  };
  return <ChatMessage message={msg} />;
};

export const AssistantWithReasoning: Story = () => {
  const msg: UIMessage = {
    id: "4",
    role: "assistant",
    parts: [
      {
        type: "reasoning",
        text: "I will list the files first, then sum up.\n\n1. Run `ls -la`\n2. Keep the `.ts` files\n3. Count the lines",
      },
      {
        type: "text",
        text: "I found **12 TypeScript files** in the project.",
      },
    ],
  };
  return <ChatMessage message={msg} />;
};

export const AssistantWithToolCall: Story = () => {
  const msg: UIMessage = {
    id: "5",
    role: "assistant",
    parts: [
      { type: "text", text: "Running the command now:" },
      {
        type: "tool-bash",
        toolCallId: "tc1",
        toolName: "bash",
        state: "output-available",
        input: { command: "ls -la src/" },
        output:
          "total 48\n-rw-r--r-- 1 user user  142 Mar 12 10:00 index.ts\n-rw-r--r-- 1 user user   89 Mar 12 10:00 server.ts",
      },
      { type: "text", text: "There are **2 files** in `src/`." },
    ],
  };
  return <ChatMessage message={msg} />;
};

export const AssistantWithImageAttachment: Story = () => {
  const msg: UIMessage = {
    id: "6",
    role: "assistant",
    parts: [
      { type: "text", text: "I found this image in the results:" },
      {
        type: "file",
        mediaType: "image/svg+xml",
        url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 100'><rect width='200' height='100' fill='%23C4E34F'/><text x='100' y='55' text-anchor='middle' fill='white' font-family='monospace'>loopzero</text></svg>",
        filename: "logo.svg",
      },
    ],
  };
  return <ChatMessage message={msg} />;
};

export const AssistantWithSources: Story = () => {
  const msg: UIMessage = {
    id: "7",
    role: "assistant",
    parts: [
      {
        type: "text",
        text: "The documentation recommends composition here. See:",
      },
      {
        type: "source-url",
        sourceId: "s1",
        url: "https://react.dev/reference/react/Fragment",
        title: "React Fragment",
      },
      {
        type: "source-document",
        sourceId: "s2",
        mediaType: "application/pdf",
        title: "Design system whitepaper",
      },
    ],
  };
  return <ChatMessage message={msg} />;
};

export const AssistantWithActions: Story = () => {
  const msg: UIMessage = {
    id: "8",
    role: "assistant",
    parts: [{ type: "text", text: "This answer has actions below it." }],
  };
  return (
    <ChatMessage
      message={msg}
      actions={
        <ChatMessageToolbar>
          <ChatMessageActions>
            <ChatMessageAction tooltip="Copy" label="Copy">
              <CopyIcon className="size-3.5" aria-hidden="true" />
            </ChatMessageAction>
            <ChatMessageAction tooltip="Regenerate" label="Regenerate">
              <RefreshCcwIcon className="size-3.5" aria-hidden="true" />
            </ChatMessageAction>
            <ChatMessageAction tooltip="Good response" label="Thumbs up">
              <ThumbsUpIcon className="size-3.5" aria-hidden="true" />
            </ChatMessageAction>
            <ChatMessageAction tooltip="Bad response" label="Thumbs down">
              <ThumbsDownIcon className="size-3.5" aria-hidden="true" />
            </ChatMessageAction>
          </ChatMessageActions>
        </ChatMessageToolbar>
      }
    />
  );
};

export const ComposableWithBranching: Story = () => (
  <ChatMessageBranch>
    <ChatMessageBranchContent>
      <ChatMessageResponse text="Version **1** of the answer: keep it in React state." />
      <ChatMessageResponse text="Version **2** of the answer: use Zustand for global state." />
      <ChatMessageResponse text="Version **3** of the answer: server components and React Query." />
    </ChatMessageBranchContent>
    <ChatMessageBranchSelector>
      <ChatMessageBranchPrevious />
      <ChatMessageBranchPage />
      <ChatMessageBranchNext />
    </ChatMessageBranchSelector>
  </ChatMessageBranch>
);

export const SystemMessage: Story = () => {
  const msg: UIMessage = {
    id: "9",
    role: "system",
    parts: [{ type: "text", text: "You are an assistant that specializes in TypeScript." }],
  };
  return <ChatMessage message={msg} />;
};

export const StreamingText: Story = () => {
  const msg: UIMessage = {
    id: "10",
    role: "assistant",
    parts: [
      {
        type: "text",
        state: "streaming",
        // Intentionally unclosed `**bold` and `` `code `` to show streaming-safe preprocess
        text: "Let me think. I will explain it **in detail, with examples in `tsx",
      },
    ],
  };
  return <ChatMessage message={msg} />;
};
