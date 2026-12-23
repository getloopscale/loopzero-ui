"use client";

import type { FormEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { AsyncAction } from "../../../lib/use-async-action.js";
import { Button } from "../../primitives/button/index.js";
import { Dialog } from "../../primitives/dialog/index.js";
import { FormField } from "../../primitives/form-field/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

export interface TeamRulesDialogLabels {
  title: string;
  description: string;
  rules: string;
  reset: string;
  save: string;
  saving: string;
  cancel: string;
  close: string;
  error: string;
}

const defaultLabels = (t: ReturnType<typeof useLabels>): TeamRulesDialogLabels => ({
  title: t("teamRulesDialog.title"),
  description: t("teamRulesDialog.description"),
  rules: t("teamRulesDialog.rules"),
  reset: t("teamRulesDialog.reset"),
  save: t("teamRulesDialog.save"),
  saving: t("bot.saving"),
  cancel: t("bot.cancel"),
  close: t("bot.close"),
  error: t("teamRulesDialog.error"),
});

export interface TeamRulesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The rules in force. */
  rules: string;
  /** The rules the product ships. Offers to restore them when they differ from the text. */
  originalRules?: string;
  /** Saves the rules. The dialog closes when it resolves; a rejection shows its message. */
  onSave: (rules: string) => unknown;
  maxLength?: number;
  /** Other settings of the team, such as an `AutopilotSwitch`, above the rules. */
  children?: ReactNode;
  labels?: Partial<TeamRulesDialogLabels>;
}

type FormProps = Omit<TeamRulesDialogProps, "open" | "labels"> & {
  text: TeamRulesDialogLabels;
  action: AsyncAction;
};

function TeamRulesForm({
  onOpenChange,
  rules,
  originalRules,
  onSave,
  maxLength,
  children,
  text,
  action,
}: FormProps) {
  const [draft, setDraft] = useState(rules);
  const field = useRef<HTMLTextAreaElement>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (await action.run(() => onSave(draft))) onOpenChange(false);
  }

  return (
    <form onSubmit={save} className="flex min-h-0 flex-1 flex-col">
      <Dialog.Header className="pr-12">
        <Dialog.Title>{text.title}</Dialog.Title>
        <Dialog.Description>{text.description}</Dialog.Description>
      </Dialog.Header>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto px-6 py-3 [overflow-wrap:anywhere]">
        {children}
        <FormField>
          <FormField.Label>{text.rules}</FormField.Label>
          <FormField.Control>
            <Textarea
              ref={field}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={10}
              maxLength={maxLength}
              disabled={action.pending}
            />
          </FormField.Control>
        </FormField>
        {originalRules !== undefined && originalRules !== draft ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="w-fit"
            disabled={action.pending}
            onClick={() => {
              setDraft(originalRules);
              field.current?.focus();
            }}
          >
            {text.reset}
          </Button>
        ) : null}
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
        <Button type="submit" disabled={action.pending || draft === rules}>
          {action.pending ? text.saving : text.save}
        </Button>
      </Dialog.Footer>
    </form>
  );
}

/** TeamRulesDialog: edits the rules every bot of the team follows. */
function TeamRulesDialog({ open, onOpenChange, labels, ...props }: TeamRulesDialogProps) {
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
        className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden"
      >
        <TeamRulesForm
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
TeamRulesDialog.displayName = "TeamRulesDialog";

export { TeamRulesDialog };
