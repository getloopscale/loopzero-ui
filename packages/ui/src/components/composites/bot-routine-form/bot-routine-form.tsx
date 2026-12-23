"use client";

import type { FormEvent, FormHTMLAttributes } from "react";
import { forwardRef, useState } from "react";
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

/** Something that happens in an app the bot is connected to. */
export interface BotRoutineEvent {
  id: string;
  /** As the person reads it: "A pull request opens". */
  label: string;
}

export type BotRoutineTrigger = { kind: "webhook" } | { kind: "event"; eventId: string };

/** A routine that waits for something other than the clock. */
export interface NewTriggeredBotRoutine {
  instruction: string;
  trigger: BotRoutineTrigger;
}

type Start = "schedule" | BotRoutineTrigger["kind"];

type ScheduleKind = BotRoutineSchedule["kind"];

export interface BotRoutineFormLabels {
  instruction: string;
  instructionHint: string;
  start: string;
  starts: Record<Start, string>;
  event: string;
  webhookHint: string;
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
  start: "When should it run?",
  starts: {
    schedule: "On a schedule",
    webhook: "When a link is called",
    event: "When something happens",
  },
  event: "What happens",
  webhookHint: "You get the link once the routine is added.",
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
  /**
   * Adds a routine that does not follow the clock. When it is given the form asks what starts the
   * routine: a call to a link, or one of `events`.
   */
  onAddTriggered?: (routine: NewTriggeredBotRoutine) => unknown;
  events?: readonly BotRoutineEvent[];
  /** Defaults to the browser's time zone. */
  defaultTimezone?: string;
  disabled?: boolean;
  labels?: Partial<BotRoutineFormLabels>;
}

/** BotRoutineForm: gives a bot something to do on a schedule, on a call or on an event. */
const BotRoutineForm = forwardRef<HTMLFormElement, BotRoutineFormProps>(
  (
    {
      className,
      onAdd,
      onAddTriggered,
      events = [],
      defaultTimezone,
      disabled = false,
      labels,
      ...props
    },
    ref,
  ) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const [instruction, setInstruction] = useState("");
    const [chosenStart, setStart] = useState<Start>("schedule");
    const [chosenEvent, setChosenEvent] = useState<string>();
    const [kind, setKind] = useState<ScheduleKind>("daily");
    const [weekday, setWeekday] = useState(1);
    const [time, setTime] = useState("09:00");
    const [timezone, setTimezone] = useState(() => defaultTimezone ?? localTimezone());
    const { pending, error, run } = useAsyncAction();
    const zone = timezone.trim();
    const zoneInvalid = !isTimezone(zone);
    const blocked = disabled || pending;
    const starts: Start[] = ["schedule"];
    if (onAddTriggered) starts.push("webhook");
    if (onAddTriggered && events.length > 0) starts.push("event");
    // What was chosen may be gone after the app changes `events`.
    const start = starts.includes(chosenStart) ? chosenStart : "schedule";
    const eventId = events.find((one) => one.id === chosenEvent)?.id ?? events[0]?.id;
    const ready =
      instruction.trim() !== "" &&
      (start !== "schedule" || (!zoneInvalid && (kind === "hourly" || time !== "")));

    function add() {
      const asked = instruction.trim();
      if (start === "webhook") {
        return onAddTriggered?.({ instruction: asked, trigger: { kind: "webhook" } });
      }
      if (start === "event" && eventId !== undefined) {
        return onAddTriggered?.({ instruction: asked, trigger: { kind: "event", eventId } });
      }
      const schedule: BotRoutineSchedule =
        kind === "hourly" ? { kind } : kind === "weekly" ? { kind, weekday, time } : { kind, time };
      return onAdd({ instruction: asked, schedule, timezone: zone });
    }

    async function submit(event: FormEvent) {
      event.preventDefault();
      if (!ready || blocked) return;
      const added = await run(add);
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
          {starts.length > 1 ? (
            <FormField className="sm:col-span-2">
              <FormField.Label>{text.start}</FormField.Label>
              <FormField.Control>
                <Choice
                  value={start}
                  onChange={(next) => setStart(next as Start)}
                  options={starts.map((value) => ({ value, label: text.starts[value] }))}
                  disabled={blocked}
                />
              </FormField.Control>
              {start === "webhook" ? <FormField.Hint>{text.webhookHint}</FormField.Hint> : null}
            </FormField>
          ) : null}
          {start === "event" && eventId !== undefined ? (
            <FormField className="sm:col-span-2">
              <FormField.Label>{text.event}</FormField.Label>
              <FormField.Control>
                <Choice
                  value={eventId}
                  onChange={setChosenEvent}
                  options={events.map(({ id, label }) => ({ value: id, label }))}
                  disabled={blocked}
                />
              </FormField.Control>
            </FormField>
          ) : null}
          {start === "schedule" ? (
            <>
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
            </>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-body-sm text-destructive break-words">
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
