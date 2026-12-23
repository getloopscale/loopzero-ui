"use client";

import { forwardRef, useState } from "react";
import type { FormEvent, FormHTMLAttributes } from "react";
import { cn } from "../../../lib/cn.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Button } from "../../primitives/button/index.js";
import { FormField } from "../../primitives/form-field/index.js";
import { Input } from "../../primitives/input/index.js";
import { Select } from "../../primitives/select/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

/** When a routine runs. The app turns it into its own format, such as a cron expression. */
export type BotRoutineSchedule =
  | { kind: "hourly" }
  | { kind: "daily" | "weekdays"; time: string }
  /** `weekday` counts from 0, Sunday. */
  | { kind: "weekly"; weekday: number; time: string };

export interface NewBotRoutine {
  instruction: string;
  schedule: BotRoutineSchedule;
  /** IANA name, such as "America/Sao_Paulo". */
  timezone: string;
}

type ScheduleKind = BotRoutineSchedule["kind"];

export interface BotRoutineFormLabels {
  instruction: string;
  instructionHint: string;
  frequency: string;
  kinds: Record<ScheduleKind, string>;
  weekday: string;
  /** From Sunday to Saturday. */
  weekdays: readonly string[];
  time: string;
  timezone: string;
  timezoneError: string;
  add: string;
  adding: string;
  error: string;
}

const DEFAULT_LABELS: BotRoutineFormLabels = {
  instruction: "What should the bot do?",
  instructionHint: "Write it as you would ask in the conversation.",
  frequency: "How often",
  kinds: {
    hourly: "Every hour",
    daily: "Every day",
    weekdays: "Every weekday",
    weekly: "Every week",
  },
  weekday: "Day",
  weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  time: "Time",
  timezone: "Time zone",
  timezoneError: "This is not a time zone name. Try one like Europe/Lisbon.",
  add: "Add routine",
  adding: "Adding",
  error: "The routine was not added",
};

const KINDS: readonly ScheduleKind[] = ["hourly", "daily", "weekdays", "weekly"];

const localTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function isTimezone(name: string): boolean {
  try {
    return Boolean(name) && Boolean(new Intl.DateTimeFormat("en", { timeZone: name }));
  } catch {
    return false;
  }
}

interface ChoiceProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  disabled?: boolean;
  /** Set by `FormField.Control`. */
  id?: string;
}

/** A `Select` that `FormField.Control` can wire to its label. */
function Choice({ value, onChange, options, disabled, id }: ChoiceProps) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <Select.Trigger id={id}>
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        {options.map((option) => (
          <Select.Item key={option.value} value={option.value}>
            {option.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  );
}

export interface BotRoutineFormProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "children"> {
  /** Adds the routine. The text clears when it resolves; a rejection shows its message. */
  onAdd: (routine: NewBotRoutine) => unknown;
  /** Defaults to the browser's time zone. */
  defaultTimezone?: string;
  disabled?: boolean;
  labels?: Partial<BotRoutineFormLabels>;
}

/** BotRoutineForm: gives a bot something to do on a schedule. */
const BotRoutineForm = forwardRef<HTMLFormElement, BotRoutineFormProps>(
  ({ className, onAdd, defaultTimezone, disabled = false, labels, ...props }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const [instruction, setInstruction] = useState("");
    const [kind, setKind] = useState<ScheduleKind>("daily");
    const [weekday, setWeekday] = useState(1);
    const [time, setTime] = useState("09:00");
    const [timezone, setTimezone] = useState(() => defaultTimezone ?? localTimezone());
    const { pending, error, run } = useAsyncAction();
    const zone = timezone.trim();
    const zoneInvalid = !isTimezone(zone);
    const blocked = disabled || pending;
    const ready = instruction.trim() !== "" && !zoneInvalid && (kind === "hourly" || time !== "");

    async function submit(event: FormEvent) {
      event.preventDefault();
      if (!ready || blocked) return;
      const schedule: BotRoutineSchedule =
        kind === "hourly" ? { kind } : kind === "weekly" ? { kind, weekday, time } : { kind, time };
      const added = await run(() =>
        onAdd({ instruction: instruction.trim(), schedule, timezone: zone }),
      );
      if (added) setInstruction("");
    }

    return (
      <form
        data-slot="bot-routine-form"
        ref={ref}
        onSubmit={submit}
        className={cn("grid min-w-0 gap-4", className)}
        {...props}
      >
        <FormField>
          <FormField.Label required>{text.instruction}</FormField.Label>
          <FormField.Control>
            <Textarea
              value={instruction}
              onChange={(event) => setInstruction(event.target.value)}
              rows={2}
              maxLength={2000}
              disabled={blocked}
            />
          </FormField.Control>
          <FormField.Hint>{text.instructionHint}</FormField.Hint>
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField>
            <FormField.Label>{text.frequency}</FormField.Label>
            <FormField.Control>
              <Choice
                value={kind}
                onChange={(next) => setKind(next as ScheduleKind)}
                options={KINDS.map((value) => ({ value, label: text.kinds[value] }))}
                disabled={blocked}
              />
            </FormField.Control>
          </FormField>
          {kind === "weekly" ? (
            <FormField>
              <FormField.Label>{text.weekday}</FormField.Label>
              <FormField.Control>
                <Choice
                  value={String(weekday)}
                  onChange={(next) => setWeekday(Number(next))}
                  options={text.weekdays.map((label, day) => ({ value: String(day), label }))}
                  disabled={blocked}
                />
              </FormField.Control>
            </FormField>
          ) : null}
          {kind === "hourly" ? null : (
            <FormField>
              <FormField.Label>{text.time}</FormField.Label>
              <FormField.Control>
                <Input
                  type="time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  disabled={blocked}
                />
              </FormField.Control>
            </FormField>
          )}
          <FormField invalid={zoneInvalid}>
            <FormField.Label>{text.timezone}</FormField.Label>
            <FormField.Control>
              <Input
                value={timezone}
                onChange={(event) => setTimezone(event.target.value)}
                disabled={blocked}
              />
            </FormField.Control>
            <FormField.Error>{text.timezoneError}</FormField.Error>
          </FormField>
        </div>
        {error ? (
          <p role="alert" className="break-words text-body-sm text-destructive">
            {text.error}: {error}
          </p>
        ) : null}
        <Button type="submit" className="w-fit" disabled={!ready || blocked}>
          {pending ? text.adding : text.add}
        </Button>
      </form>
    );
  },
);
BotRoutineForm.displayName = "BotRoutineForm";

export { BotRoutineForm };
