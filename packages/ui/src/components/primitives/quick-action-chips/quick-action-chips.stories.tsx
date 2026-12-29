import type { Story } from "@ladle/react";
import { BookOpen, Code2, MessageSquare, Palette, Shuffle, User } from "lucide-react";
import { QuickActionChips } from "./quick-action-chips.js";

export default { title: "Primitives / Chat / QuickActionChips" };

export const Default: Story = () => (
  <QuickActionChips
    actions={[
      { id: "write", label: "Write", icon: BookOpen },
      { id: "learn", label: "Learn", icon: BookOpen },
      { id: "code", label: "Code", icon: Code2 },
      { id: "design", label: "Design", icon: Palette },
      { id: "personal", label: "Personal", icon: User },
      { id: "auto", label: "Surprise me", icon: Shuffle, primary: true },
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
