import { type ReactNode, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { Button } from "../../primitives/button/index.js";
import { Dialog } from "../../primitives/dialog/index.js";

export interface ConfirmActionProps {
  /** The button that asks. */
  label: string;
  /** Id of what the button acts on, so a list of equal buttons can be told apart. */
  describedBy: string;
  disabled?: boolean;
  title: string;
  /** What is lost, in its own words. */
  description: ReactNode;
  confirm: string;
  /** Said by the button while the action runs. */
  confirming: string;
  cancel: string;
  failed: string;
  onConfirm: () => unknown;
}

/** A button that asks before it does something that cannot be undone. */
export function ConfirmAction({
  label,
  describedBy,
  disabled,
  title,
  description,
  confirm,
  confirming,
  cancel,
  failed,
  onConfirm,
}: ConfirmActionProps) {
  const [open, setOpen] = useState(false);
  const { pending, error, run, clear } = useBotAction();
  const change = (next: boolean) => {
    if (pending) return;
    clear();
    setOpen(next);
  };
  return (
    <Dialog open={open} onOpenChange={change}>
      <Dialog.Trigger asChild>
        <Button size="sm" variant="ghost" disabled={disabled} aria-describedby={describedBy}>
          {label}
        </Button>
      </Dialog.Trigger>
      <Dialog.Content
        role="alertdialog"
        hideCloseButton
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto"
      >
        <Dialog.Header>
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description className="[overflow-wrap:anywhere] whitespace-pre-wrap">
            {description}
          </Dialog.Description>
        </Dialog.Header>
        <ActionError what={failed} reason={error} className="px-6" />
        <Dialog.Footer>
          <Button variant="secondary" disabled={pending} onClick={() => change(false)}>
            {cancel}
          </Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={async () => {
              if (await run(onConfirm)) setOpen(false);
            }}
          >
            {pending ? confirming : confirm}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  );
}
