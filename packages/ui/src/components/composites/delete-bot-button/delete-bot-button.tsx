"use client";

import { forwardRef, useState } from "react";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Button, type ButtonProps } from "../../primitives/button/index.js";
import { Dialog } from "../../primitives/dialog/index.js";

export interface DeleteBotButtonLabels {
  trigger: string;
  title: (name: string) => string;
  description: string;
  confirm: string;
  deleting: string;
  cancel: string;
  error: string;
}

const DEFAULT_LABELS: DeleteBotButtonLabels = {
  trigger: "Delete bot",
  title: (name) => `Delete ${name}?`,
  description: "Its conversation and routines go with it. This cannot be undone.",
  confirm: "Delete",
  deleting: "Deleting",
  cancel: "Keep it",
  error: "The bot was not deleted",
};

export interface DeleteBotButtonProps
  extends Omit<ButtonProps, "onClick" | "children" | "name" | "asChild"> {
  /** Name of the bot, repeated in the question. */
  botName: string;
  /** Deletes the bot. The dialog closes when it resolves; a rejection shows its message. */
  onDelete: () => unknown;
  labels?: Partial<DeleteBotButtonLabels>;
}

/** DeleteBotButton: deletes a bot after asking, and says what is lost. */
const DeleteBotButton = forwardRef<HTMLButtonElement, DeleteBotButtonProps>(
  ({ botName, onDelete, labels, variant = "ghost", size = "sm", ...props }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const [open, setOpen] = useState(false);
    const { pending, error, run, clear } = useAsyncAction();
    const change = (next: boolean) => {
      if (pending) return;
      clear();
      setOpen(next);
    };
    return (
      <Dialog open={open} onOpenChange={change}>
        <Dialog.Trigger asChild>
          <Button data-slot="delete-bot-button" ref={ref} variant={variant} size={size} {...props}>
            {text.trigger}
          </Button>
        </Dialog.Trigger>
        <Dialog.Content role="alertdialog" hideCloseButton className="w-[calc(100%-2rem)] max-w-md">
          <Dialog.Header>
            <Dialog.Title className="break-words">{text.title(botName)}</Dialog.Title>
            <Dialog.Description>{text.description}</Dialog.Description>
          </Dialog.Header>
          {error ? (
            <p role="alert" className="text-body-sm text-destructive px-6 break-words">
              {text.error}: {error}
            </p>
          ) : null}
          <Dialog.Footer>
            <Button variant="secondary" disabled={pending} onClick={() => change(false)}>
              {text.cancel}
            </Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={async () => {
                if (await run(onDelete)) setOpen(false);
              }}
            >
              {pending ? text.deleting : text.confirm}
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog>
    );
  },
);
DeleteBotButton.displayName = "DeleteBotButton";

export { DeleteBotButton };
