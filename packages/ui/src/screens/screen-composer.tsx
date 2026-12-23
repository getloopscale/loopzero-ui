import { useState } from "react";
import { AgentComposer } from "../components/composites/agent-composer/agent-composer.js";
import {
  ChatMessage,
  ChatMessageContent,
  ChatMessageRoot,
} from "../components/composites/chat-message/chat-message.js";
import { Badge } from "../components/primitives/badge/index.js";
import { Button } from "../components/primitives/button/index.js";
import { ModelSelector } from "../components/primitives/model-selector/model-selector.js";

const MODELS = [
  { id: "opus-4-7", label: "Opus 4.7", vendor: "Anthropic", tag: "smart" },
  { id: "sonnet-4-6", label: "Sonnet 4.6", vendor: "Anthropic", tag: "default" },
  { id: "haiku-4-5", label: "Haiku 4.5", vendor: "Anthropic", tag: "fast" },
  { id: "gpt-5-4", label: "GPT 5.4", vendor: "OpenAI" },
];

interface ScreenComposerProps {
  value: string;
  onValueChange: (value: string) => void;
  onSend: (text: string) => void;
  placeholder: string;
  running?: boolean;
  onStop?: () => void;
  mode?: "chat" | "code";
}

/** Composer of the screens. While the agent works, a written message can be queued. */
export function ScreenComposer({
  value,
  onValueChange,
  onSend,
  placeholder,
  running = false,
  onStop,
  mode = "chat",
}: ScreenComposerProps) {
  const [model, setModel] = useState("sonnet-4-6");
  const send = (text: string) => {
    onSend(text);
    onValueChange("");
  };
  return (
    <AgentComposer
      mode={mode}
      value={value}
      onValueChange={onValueChange}
      onSubmit={send}
      placeholder={placeholder}
      running={running}
      onStop={onStop}
      trailingActions={
        <>
          <ModelSelector
            variant="quiet"
            aria-label={`Model: ${MODELS.find((m) => m.id === model)?.label}`}
            value={model}
            onChange={setModel}
            options={MODELS}
          />
          {running && value.trim() ? (
            <Button size="sm" variant="secondary" onClick={() => send(value)}>
              Queue
            </Button>
          ) : null}
        </>
      }
    />
  );
}

export function UserMessage({ text }: { text: string }) {
  return (
    <ChatMessage
      message={{ id: text, role: "user", parts: [{ type: "text", text }] }}
      className="break-words"
    />
  );
}

export interface FollowUp {
  id: number;
  text: string;
  queued: boolean;
}

/** Messages sent from the composer of a task screen. */
export function FollowUps({ items }: { items: FollowUp[] }) {
  return items.map((item) => (
    <ChatMessageRoot key={item.id} from="user">
      <ChatMessageContent className="break-words">{item.text}</ChatMessageContent>
      {item.queued ? (
        <Badge variant="default" size="sm" className="ml-auto">
          Queued
        </Badge>
      ) : null}
    </ChatMessageRoot>
  ));
}

export function useFollowUps() {
  const [items, setItems] = useState<FollowUp[]>([]);
  const add = (text: string, queued: boolean) =>
    setItems((current) => [...current, { id: current.length, text, queued }]);
  return { items, add };
}
