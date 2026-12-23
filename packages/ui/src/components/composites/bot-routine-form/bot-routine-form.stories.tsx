import type { Story } from "@ladle/react";
import { BotRoutineForm } from "./bot-routine-form.js";

export default { title: "Composites / Bot / BotRoutineForm" };

export const Default: Story = () => (
  <BotRoutineForm
    className="max-w-xl"
    defaultTimezone="America/Sao_Paulo"
    onAdd={() => new Promise((resolve) => setTimeout(resolve, 900))}
  />
);

export const Triggers: Story = () => (
  <BotRoutineForm
    className="max-w-xl"
    defaultTimezone="America/Sao_Paulo"
    onAdd={() => undefined}
    onAddTriggered={() => undefined}
    events={[
      { id: "pr", label: "A pull request opens" },
      { id: "mail", label: "An email arrives" },
    ]}
  />
);
