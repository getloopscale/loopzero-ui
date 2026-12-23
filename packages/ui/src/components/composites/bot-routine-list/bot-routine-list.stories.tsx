import type { Story } from "@ladle/react";
import { useState } from "react";
import { type BotRoutine, BotRoutineList } from "./bot-routine-list.js";

export default { title: "Composites / Bot / BotRoutineList" };

const ROUTINES: BotRoutine[] = [
  {
    id: "numbers",
    instruction: "Send me the numbers of last week, with a link to each source",
    schedule: "Every Monday at 09:00",
    timezone: "America/Sao_Paulo",
    lastRun: { state: "done", at: "Monday, 09:01" },
  },
  {
    id: "competitors",
    instruction: "Check what competitors shipped",
    schedule: "Every weekday at 08:00",
    timezone: "America/Sao_Paulo",
    enabled: false,
    lastRun: {
      state: "failed",
      at: "Friday, 08:00",
      error: "The search account ran out of credit.",
    },
  },
];

export const Default: Story = () => {
  const [routines, setRoutines] = useState(ROUTINES);
  return (
    <BotRoutineList
      className="max-w-xl"
      routines={routines}
      onRun={(id) =>
        setRoutines((all) =>
          all.map((one) => (one.id === id ? { ...one, lastRun: { state: "running" } } : one)),
        )
      }
      onEnabledChange={(id, enabled) =>
        setRoutines((all) => all.map((one) => (one.id === id ? { ...one, enabled } : one)))
      }
      onRemove={(id) => setRoutines((all) => all.filter((one) => one.id !== id))}
    />
  );
};

export const Empty: Story = () => <BotRoutineList className="max-w-xl" routines={[]} />;

export const Triggers: Story = () => (
  <BotRoutineList
    className="max-w-xl"
    routines={[
      {
        id: "news",
        instruction: "Tell me what launched since yesterday",
        schedule: "Every weekday at 08:00",
        startsOn: "schedule",
      },
      {
        id: "order",
        instruction: "Summarise the order and post it in the team chat",
        schedule: "When a link is called",
        startsOn: "webhook",
        webhookUrl: "https://example.com/hooks/orders/new",
      },
      {
        id: "review",
        instruction: "Review the change and say what could break",
        schedule: "When a pull request opens",
        startsOn: "event",
      },
    ]}
    onRun={() => undefined}
    onRemove={() => undefined}
  />
);
