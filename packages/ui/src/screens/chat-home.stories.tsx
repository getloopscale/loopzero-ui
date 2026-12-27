import type { Story } from "@ladle/react";
import {
  Code2,
  FolderKanban,
  GraduationCap,
  MessageSquare,
  Package,
  Palette,
  PenLine,
  SquarePen,
  User,
} from "lucide-react";
import { useRef, useState } from "react";
import { AgentStartingState } from "../components/primitives/agent-starting-state/agent-starting-state.js";
import { ChatThread } from "../components/primitives/chat-thread/chat-thread.js";
import { QuickActionChips } from "../components/primitives/quick-action-chips/quick-action-chips.js";
import { ScreenComposer, UserMessage } from "./screen-composer.js";
import { ScreenShell } from "./screen-shell.js";

/**
 * Chat home. Someone opening the app decides what to ask, so the composer is the one thing in the
 * middle of the page and the starters below it only fill it in.
 */
export default { title: "Screens / Chat Home" };

const RECENT = [
  "Identify what a video is about",
  "Make the sample invoice more realistic",
  "Sales invoices as PDF",
  "Structure OCR data from receipts",
  "Dog in the park",
  "Compare ChatGPT, Gemini and Claude",
  "Count the rows of a spreadsheet",
  "History of Brazil",
  "Sales database",
  "Export a fictional cash flow to Excel",
];

const STARTERS = [
  { id: "Help me write ", label: "Write", icon: PenLine },
  { id: "Teach me about ", label: "Learn", icon: GraduationCap },
  { id: "Write code that ", label: "Code", icon: Code2 },
  { id: "Design a ", label: "Design", icon: Palette },
  { id: "Help me plan ", label: "Personal", icon: User },
];

export const Default: Story = () => {
  const [prompt, setPrompt] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const page = useRef<HTMLDivElement>(null);

  const composer = (
    <ScreenComposer
      value={prompt}
      onValueChange={setPrompt}
      placeholder="Ask anything"
      running={running}
      onStop={() => setRunning(false)}
      onSend={(text) => {
        setSent((messages) => [...messages, text]);
        setRunning(true);
      }}
    />
  );

  return (
    <div ref={page}>
      <ScreenShell
        initialMode="chat"
        sidebar={{
          title: "LoopZero",
          current: "New chat",
          sections: [
            {
              items: [
                { label: "New chat", icon: SquarePen },
                { label: "Chats", icon: MessageSquare },
                { label: "Projects", icon: FolderKanban },
                { label: "Artifacts", icon: Package },
              ],
            },
            { title: "Recent", items: RECENT.map((label) => ({ label })) },
          ],
        }}
        composer={sent.length > 0 ? composer : undefined}
      >
        {sent.length > 0 ? (
          <ChatThread>
            {sent.map((text, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: messages are only appended
              <UserMessage key={index} text={text} />
            ))}
            {running ? (
              <AgentStartingState label="Thinking…" />
            ) : (
              <p className="text-body-md text-muted-foreground">
                You stopped this answer. Send a message to go on.
              </p>
            )}
          </ChatThread>
        ) : (
          <div className="flex flex-1 flex-col justify-center gap-8 pb-16">
            <h1 className="text-center text-2xl font-normal tracking-tight text-balance">
              Start a conversation
            </h1>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
              {composer}
              <QuickActionChips
                actions={STARTERS}
                onSelect={(text) => {
                  setPrompt(text);
                  page.current?.querySelector("textarea")?.focus();
                }}
              />
            </div>
          </div>
        )}
      </ScreenShell>
    </div>
  );
};
