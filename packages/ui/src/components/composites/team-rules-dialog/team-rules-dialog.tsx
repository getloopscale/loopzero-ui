"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { type AsyncAction, useAsyncAction } from "../../../lib/use-async-action.js";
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

const DEFAULT_LABELS: TeamRulesDialogLabels = {
  title: "Team rules",
  description: "Every bot reads these rules before it answers.",
  rules: "Rules",
  reset: "Restore the original rules",
  save: "Save rules",
  saving: "Saving",
  cancel: "Cancel",
  close: "Close",
  error: "The rules were not saved",
};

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
      <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto px-6 py-3">
        {children}
        <FormField>
          <FormField.Label>{text.rules}</FormField.Label>
          <FormField.Control>
            <Textarea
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
            onClick={() => setDraft(originalRules)}
          >
            {text.reset}
          </Button>
        ) : null}
      </div>
      {action.error ? (
        <p role="alert" className="break-words px-6 pt-3 text-body-sm text-destructive">
          {text.error}: {action.error}
        </p>
      ) : null}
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
  const text = { ...DEFAULT_LABELS, ...labels };
  const action = useAsyncAction();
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
