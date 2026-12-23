import type { Story } from "@ladle/react";
import { BookOpen, Code2, MessageSquare, Palette, Sparkles, User } from "lucide-react";
import { QuickActionChips } from "./quick-action-chips.js";

export default { title: "Primitives / Chat / QuickActionChips" };

export const Default: Story = () => (
  <QuickActionChips
    actions={[
      { id: "write", label: "Escrever", icon: BookOpen },
      { id: "learn", label: "Aprender", icon: BookOpen },
      { id: "code", label: "Código", icon: Code2 },
      { id: "design", label: "Design", icon: Palette },
      { id: "personal", label: "Assuntos pessoais", icon: User },
      { id: "auto", label: "Escolha do LoopZero", icon: Sparkles, primary: true },
    ]}
  />
);

export const List: Story = () => (
  <QuickActionChips
    variant="list"
    className="max-w-[770px]"
    actions={[
      { id: "reply", label: "Answer a customer", icon: MessageSquare },
      { id: "plan", label: "Plan my week", icon: MessageSquare },
      { id: "summarize", label: "Summarize a text", icon: MessageSquare },
    ]}
  />
);

export const LongText: Story = () => (
  <QuickActionChips
    actions={[
      { id: "a", label: "Compare the errors of the last seven deploys and group them by cause" },
      { id: "b", label: "Short one", primary: true },
    ]}
  />
);
