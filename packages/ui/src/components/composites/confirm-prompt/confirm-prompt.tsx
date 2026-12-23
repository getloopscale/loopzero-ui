"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Badge } from "../../primitives/badge/index.js";
import { Button } from "../../primitives/button/index.js";

/**
 * ConfirmPrompt — binary yes/no "ask the user" card for agent surfaces.
 *
 * The simplest member of the prompt family: a question with an optional header
 * chip and two actions. Use `variant="destructive"` for dangerous confirmations
 * (delete, drop, force-push) — it tones the confirm button red and exposes the
 * card as an `alertdialog` so assistive tech announces the stakes.
 *
 * Renders one question at a time — sequencing is the consumer's responsibility.
 */

export interface ConfirmPromptProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  /** The question being asked. */
  question: ReactNode;
  /** Optional secondary line under the question. */
  description?: ReactNode;
  /** Optional short header chip (rendered as a Badge). */
  badge?: ReactNode;
  /** Tone of the confirm action. `destructive` also exposes role=alertdialog. */
  variant?: "primary" | "destructive";
  /** Confirm button label. Defaults to "Confirm". */
  confirmLabel?: ReactNode;
  /** Cancel button label. Defaults to "Cancel". The button always renders, and does nothing without `onCancel`. */
  cancelLabel?: ReactNode;
  /** Pressing Confirm. The buttons wait for a returned promise, and a rejection shows its message. */
  onConfirm?: () => unknown;
  /** Pressing Cancel. */
  onCancel?: () => unknown;
}

const ConfirmPrompt = forwardRef<HTMLElement, ConfirmPromptProps>(
  (
    {
      className,
      question,
      description,
      badge,
      variant = "primary",
      confirmLabel,
      cancelLabel,
      onConfirm,
      onCancel,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const { pending, error, run } = useAsyncAction();
    const baseId = useId();
    const questionId = `${baseId}-question`;
    const descriptionId = description != null ? `${baseId}-description` : undefined;
    const isDestructive = variant === "destructive";

    return (
      <section
        data-slot="confirm-prompt"
        ref={ref}
        role={isDestructive ? "alertdialog" : undefined}
        aria-labelledby={questionId}
        aria-describedby={descriptionId}
        className={cn(
          "border-border bg-card text-card-foreground grid w-full grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border p-5 shadow-md",
          "duration-base ease-out-soft transition-shadow",
          isDestructive && "border-destructive/40 bg-destructive/5",
          className,
        )}
        {...props}
      >
        <header className="flex items-start justify-between gap-3">
          <h3
            id={questionId}
            className="font-display text-foreground text-title-md min-w-0 tracking-tight [overflow-wrap:anywhere]"
          >
            {question}
          </h3>
          {badge != null ? (
            <Badge
              variant={isDestructive ? "destructive" : "primary"}
              size="sm"
              className="max-w-[50%] shrink-0 [overflow-wrap:anywhere] whitespace-normal"
            >
              {badge}
            </Badge>
          ) : null}
        </header>
        {description != null ? (
          <p
            id={descriptionId}
            className="text-body-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {description}
          </p>
        ) : null}

        {error !== undefined ? (
          <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
            {t("prompt.failed", { reason: error })}
          </p>
        ) : null}
        <footer className="flex flex-wrap items-center justify-end gap-2">
          {pending ? (
            <p role="status" className="text-body-sm text-muted-foreground mr-auto">
              {t("prompt.sending")}
            </p>
          ) : null}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => run(() => onCancel?.())}
            aria-disabled={pending || undefined}
            className="aria-disabled:opacity-50"
          >
            {cancelLabel ?? t("prompt.cancel")}
          </Button>
          <Button
            size="sm"
            variant={isDestructive ? "destructive" : "primary"}
            onClick={() => run(() => onConfirm?.())}
            aria-disabled={pending || undefined}
            className="aria-disabled:opacity-50"
          >
            {confirmLabel ?? t("prompt.confirm")}
          </Button>
        </footer>
      </section>
    );
  },
);
ConfirmPrompt.displayName = "ConfirmPrompt";

export { ConfirmPrompt };
