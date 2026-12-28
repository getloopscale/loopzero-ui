"use client";

import type { FormEvent } from "react";
import { useId, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { AsyncAction } from "../../../lib/use-async-action.js";
import { BotFace } from "../../primitives/bot-face/index.js";
import { BotFacePicker, type BotFacePickerLabels } from "../../primitives/bot-face-picker/index.js";
import { Button } from "../../primitives/button/index.js";
import { Dialog } from "../../primitives/dialog/index.js";
import { FormField } from "../../primitives/form-field/index.js";
import { Input } from "../../primitives/input/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

export interface BotTemplate {
  id: string;
  name: string;
  /** One line: what the bot is for. */
  role: string;
  face: BotFaceLook;
}

/** What the person asked for: a ready-made bot, or one described in their own words. */
export type NewBotRequest = { name: string; face: BotFaceLook } & (
  | { kind: "template"; templateId: string }
  | { kind: "description"; description: string }
);

export interface NewBotDialogLabels {
  title: string;
  description: string;
  name: string;
  start: string;
  custom: string;
  customHint: string;
  job: string;
  jobHint: string;
  create: string;
  creating: string;
  cancel: string;
  close: string;
  error: string;
}

const defaultLabels = (t: ReturnType<typeof useLabels>): NewBotDialogLabels => ({
  title: t("newBotDialog.title"),
  description: t("newBotDialog.description"),
  name: t("bot.name"),
  start: t("newBotDialog.start"),
  custom: t("newBotDialog.custom"),
  customHint: t("newBotDialog.customHint"),
  job: t("newBotDialog.job"),
  jobHint: t("newBotDialog.jobHint"),
  create: t("newBotDialog.create"),
  creating: t("newBotDialog.creating"),
  cancel: t("bot.cancel"),
  close: t("bot.close"),
  error: t("newBotDialog.error"),
});

const FIRST_FACE: BotFaceLook = { shape: "round", color: "blue" };

export interface NewBotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Creates the bot. The dialog closes when it resolves; a rejection shows its message. */
  onCreate: (request: NewBotRequest) => unknown;
  templates?: BotTemplate[];
  /** The fewest characters a description needs before the bot can be created. Default 1. */
  minDescriptionLength?: number;
  labels?: Partial<NewBotDialogLabels>;
  faceLabels?: Partial<BotFacePickerLabels>;
}

type FormProps = Omit<NewBotDialogProps, "open" | "labels"> & {
  text: NewBotDialogLabels;
  action: AsyncAction;
};

function NewBotForm({
  onOpenChange,
  onCreate,
  templates = [],
  minDescriptionLength = 1,
  text,
  faceLabels,
  action,
}: FormProps) {
  const id = useId();
  const [templateId, setTemplateId] = useState<string>();
  const [name, setName] = useState("");
  const [face, setFace] = useState(FIRST_FACE);
  const [description, setDescription] = useState("");
  const template = templates.find((candidate) => candidate.id === templateId);
  const described = description.trim().length >= Math.max(1, minDescriptionLength);
  const ready = name.trim() !== "" && (template !== undefined || described);

  function pick(next: BotTemplate | undefined) {
    // A name the person typed stays; one that came from a template goes with it.
    const typed = name.trim() !== "" && !templates.some((known) => known.name === name);
    setTemplateId(next?.id);
    if (!typed) setName(next?.name ?? "");
    if (next) setFace(next.face);
  }

  async function create(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    const common = { name: name.trim(), face };
    const created = await action.run(() =>
      onCreate(
        template
          ? { kind: "template", templateId: template.id, ...common }
          : { kind: "description", description: description.trim(), ...common },
      ),
    );
    if (created) onOpenChange(false);
  }

  const choice = (picked: boolean) =>
    cn(
      "relative flex min-w-0 items-center gap-3 rounded-md border p-3 transition-colors",
      "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:enabled]:cursor-pointer",
      "has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-2",
      picked ? "border-foreground bg-muted" : "border-border has-[:enabled]:hover:bg-muted",
    );

  return (
    <form onSubmit={create} className="flex min-h-0 flex-1 flex-col">
      <Dialog.Header className="pr-12">
        <Dialog.Title>{text.title}</Dialog.Title>
        <Dialog.Description>{text.description}</Dialog.Description>
      </Dialog.Header>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto px-6 py-3 [overflow-wrap:anywhere]">
        {templates.length > 0 ? (
          <fieldset disabled={action.pending} className="min-w-0">
            <legend className="text-body-sm mb-2 font-medium">{text.start}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {templates.map((option) => (
                <label key={option.id} className={choice(option.id === templateId)}>
                  <input
                    type="radio"
                    name={`${id}-template`}
                    data-template=""
                    checked={option.id === templateId}
                    onChange={() => pick(option)}
                    className="sr-only"
                  />
                  <BotFace look={option.face} size={36} still />
                  <span className="grid min-w-0 grid-cols-1">
                    <span className="text-body-md font-medium">{option.name}</span>
                    <span className="text-body-sm text-muted-foreground">{option.role}</span>
                  </span>
                </label>
              ))}
              <label className={choice(template === undefined)}>
                <input
                  type="radio"
                  name={`${id}-template`}
                  data-template=""
                  checked={template === undefined}
                  onChange={() => pick(undefined)}
                  className="sr-only"
                />
                <span className="grid min-w-0 grid-cols-1">
                  <span className="text-body-md font-medium">{text.custom}</span>
                  <span className="text-body-sm text-muted-foreground">{text.customHint}</span>
                </span>
              </label>
            </div>
          </fieldset>
        ) : null}
        {template ? null : (
          <FormField>
            <FormField.Label required>{text.job}</FormField.Label>
            <FormField.Control>
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                maxLength={2000}
                disabled={action.pending}
              />
            </FormField.Control>
            <FormField.Hint>{text.jobHint}</FormField.Hint>
          </FormField>
        )}
        <FormField>
          <FormField.Label required>{text.name}</FormField.Label>
          <FormField.Control>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={40}
              disabled={action.pending}
            />
          </FormField.Control>
        </FormField>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <BotFace
            look={face}
            mood={action.pending ? "thinking" : "idle"}
            size={88}
            morph
            followPointer
            className="mx-auto sm:mx-0"
          />
          <BotFacePicker
            className="min-w-0 flex-1"
            value={face}
            onChange={setFace}
            disabled={action.pending}
            labels={faceLabels}
          />
        </div>
      </div>
      <ActionError what={text.error} reason={action.error} className="px-6 pt-3" />
      <Dialog.Footer>
        <Button
          type="button"
          variant="ghost"
          disabled={action.pending}
          onClick={() => onOpenChange(false)}
        >
          {text.cancel}
        </Button>
        <Button type="submit" disabled={!ready || action.pending}>
          {action.pending ? text.creating : text.create}
        </Button>
      </Dialog.Footer>
    </form>
  );
}

/**
 * NewBotDialog: creates a bot from a template or from a description. While `onCreate` runs the
 * dialog stays open; what was typed survives a failure.
 */
function NewBotDialog({ open, onOpenChange, labels, ...props }: NewBotDialogProps) {
  const text = { ...defaultLabels(useLabels()), ...labels };
  const action = useBotAction();
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (action.pending) return;
        action.clear();
        onOpenChange(next);
      }}
    >
      <Dialog.Content
        closeLabel={text.close}
        hideCloseButton={action.pending}
        onOpenAutoFocus={(event) => {
          // The first radio would take the focus even when another one is checked.
          const dialog = event.currentTarget as HTMLElement;
          const checked = dialog.querySelector<HTMLElement>("input[data-template]:checked");
          if (!checked) return;
          event.preventDefault();
          checked.focus();
        }}
        className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden"
      >
        <NewBotForm
          {...props}
          text={text}
          action={action}
          onOpenChange={(next) => {
            action.clear();
            onOpenChange(next);
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
NewBotDialog.displayName = "NewBotDialog";

export { NewBotDialog };
