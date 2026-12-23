"use client";

import { forwardRef, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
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

const defaultLabels = (t: ReturnType<typeof useLabels>): DeleteBotButtonLabels => ({
  trigger: t("deleteBotButton.trigger"),
  title: (name) => t("deleteBotButton.title", { name }),
  description: t("deleteBotButton.description"),
  confirm: t("deleteBotButton.confirm"),
  deleting: t("deleteBotButton.deleting"),
  cancel: t("bot.keep"),
  error: t("deleteBotButton.error"),
});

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
    const text = { ...defaultLabels(useLabels()), ...labels };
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
          <Button data-slot="delete-bot-button" ref={ref} variant={variant} size={size} {...props}>
            {text.trigger}
          </Button>
        </Dialog.Trigger>
        <Dialog.Content
          role="alertdialog"
          hideCloseButton
          className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto"
        >
          <Dialog.Header>
            <Dialog.Title className="[overflow-wrap:anywhere]">{text.title(botName)}</Dialog.Title>
            <Dialog.Description>{text.description}</Dialog.Description>
          </Dialog.Header>
          <ActionError what={text.error} reason={error} className="px-6" />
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
