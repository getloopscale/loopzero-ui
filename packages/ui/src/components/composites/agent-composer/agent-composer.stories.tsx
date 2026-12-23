import type { Story } from "@ladle/react";
import { Bookmark, FileText, MessageSquare, Plus, Terminal } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "../../primitives/button/index.js";
import { DropdownMenu } from "../../primitives/dropdown-menu/index.js";
import { ModelSelector } from "../../primitives/model-selector/index.js";
import { QuickActionChips } from "../../primitives/quick-action-chips/index.js";
import type { ChatComposerVariant } from "../chat-composer/index.js";
import { AgentComposer } from "./agent-composer.js";

export default { title: "Composites / Agent / AgentComposer" };

const COMMANDS = [
  { id: "1", label: "/clear", description: "Reset session", icon: Terminal },
  { id: "2", label: "/checkpoint", description: "Save state", icon: Terminal },
  { id: "3", label: "/undo", description: "Undo last action", icon: Terminal },
  { id: "4", label: "/help", description: "Show help", icon: Terminal },
];

const FILES = [
  {
    id: "1",
    label: "src/components/AlignmentGrid.tsx",
    description: "modified · +85 −12",
    icon: FileText,
  },
  { id: "2", label: "src/components/PanelGrid.tsx", description: "new", icon: FileText },
  { id: "3", label: "src/styles/tokens.css", description: "modified · +2 −1", icon: FileText },
];

const MEMORIES = [
  { id: "1", label: "#alignment-grid", description: "snap not stiffness", icon: Bookmark },
  { id: "2", label: "#auth-flow", description: "OAuth device flow", icon: Bookmark },
];

const MODELS = [
  { id: "gemini-2.5-flash", label: "gemini-2.5-flash", vendor: "Google" },
  { id: "claude-sonnet-5-5", label: "claude-sonnet-5-5", vendor: "Anthropic" },
];

const STARTS = [
  { trigger: "/", label: "Run a command", icon: Terminal },
  { trigger: "@", label: "Reference a file", icon: FileText },
  { trigger: "#", label: "Recall a memory", icon: Bookmark },
];

const SUGGESTIONS = [
  "How is the factory doing now?",
  "What needs me?",
  "How is the backlog going?",
];

/** The empty chat of LoopFactory. The "+" types a trigger, which opens its menu. */
function EmptyChat({ variant }: { variant: ChatComposerVariant }) {
  const [value, setValue] = useState("");
  const [model, setModel] = useState("gemini-2.5-flash");
  const [running, setRunning] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const picked = useRef(false);

  const send = () => {
    setValue("");
    setRunning(true);
  };

  return (
    <div
      ref={page}
      className="mx-auto flex min-h-[calc(100dvh-6rem)] w-full max-w-[770px] flex-col justify-center pb-24"
    >
      <h1 className="mb-8 text-center text-[26px] font-normal tracking-tight">
        Ready when you are.
      </h1>
      <AgentComposer
        variant={variant}
        value={value}
        onValueChange={setValue}
        placeholder="Ask the factory"
        textareaLabel="Message to the factory"
        commands={COMMANDS}
        files={FILES}
        memories={MEMORIES}
        running={running}
        onSubmit={send}
        onStop={() => setRunning(false)}
        leadingActions={
          <DropdownMenu>
            <DropdownMenu.Trigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="More actions"
                className="text-muted-foreground hover:text-foreground size-7 rounded-md"
              >
                <Plus />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content
              align="start"
              side="top"
              className="min-w-56"
              onCloseAutoFocus={(event) => {
                if (!picked.current) return;
                picked.current = false;
                event.preventDefault();
                page.current?.querySelector("textarea")?.focus();
              }}
            >
              {STARTS.map(({ trigger, label, icon: Icon }) => (
                <DropdownMenu.Item
                  key={trigger}
                  onSelect={() => {
                    picked.current = true;
                    setValue(trigger);
                  }}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                  <span className="text-muted-foreground ml-auto font-mono">{trigger}</span>
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu>
        }
        trailingActions={
          <ModelSelector
            variant="quiet"
            aria-label={`Model: ${model}`}
            value={model}
            onChange={setModel}
            options={MODELS}
          />
        }
      />
      <QuickActionChips
        variant="list"
        className="mt-6"
        onSelect={send}
        actions={SUGGESTIONS.map((label) => ({ id: label, label, icon: MessageSquare }))}
      />
    </div>
  );
}

export const Default: Story = () => <EmptyChat variant="compact" />;

/** Starts at two rows of text, for a page where longer messages are expected. */
export const TwoRowCard: Story = () => <EmptyChat variant="default" />;

export const NoMatches: Story = () => {
  const [value, setValue] = useState("Look at @report");
  return (
    <div className="max-w-2xl pt-28">
      <AgentComposer
        value={value}
        onValueChange={setValue}
        files={[]}
        emptyLabels={{ "@": "No file with that name in this project" }}
      />
    </div>
  );
};
