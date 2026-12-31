import type { Story } from "@ladle/react";
import { CalendarClock, GitFork, MessageSquare, Send, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { FlowCanvas, type FlowNode } from "./flow-canvas.client.js";

export default { title: "Composites / Bots / Flow canvas" };

const start = { id: "start", title: "Every weekday at 08:00", icon: <CalendarClock /> };
const steps = (ran: boolean): FlowNode[] => [
  {
    id: "read",
    title: "Scout",
    detail: "Look for the price of the drill in the three shops",
    icon: <MessageSquare />,
    ...(ran ? { state: "done" as const } : {}),
  },
  {
    id: "if",
    title: "Decide",
    detail: "Is it cheaper than yesterday?",
    icon: <GitFork />,
    ...(ran ? { state: "done" as const } : {}),
    branches: [
      {
        label: "Yes",
        nodes: [
          {
            id: "ok",
            title: "Wait for my OK",
            icon: <ShieldCheck />,
            ...(ran ? { state: "waiting" as const } : {}),
          },
          { id: "tell", title: "Send me the result", icon: <Send /> },
        ],
      },
      { label: "No", nodes: [] },
    ],
  },
];
const kinds = [
  { value: "ask", label: "Ask a bot", icon: <MessageSquare /> },
  { value: "if", label: "Decide", icon: <GitFork /> },
];

export const Editing: Story = () => {
  const [selected, setSelected] = useState("read");
  return (
    <FlowCanvas
      aria-label="Price watch"
      role="region"
      start={start}
      nodes={steps(false)}
      selected={selected}
      onSelect={setSelected}
      kinds={kinds}
      onInsert={() => undefined}
    />
  );
};

export const Running: Story = () => (
  <FlowCanvas aria-label="Price watch" role="region" start={start} nodes={steps(true)} />
);
