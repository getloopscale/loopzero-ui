"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { onEnter } from "../../../lib/prompt.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Badge } from "../../primitives/badge/index.js";
import { Button } from "../../primitives/button/index.js";
import { Input } from "../../primitives/input/index.js";
import { Label } from "../../primitives/label/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

/**
 * TextPrompt — free-text "ask the user" card for agent surfaces.
 *
 * The open-ended sibling of `ChoicePrompt`: a question with an optional header
 * chip and a single-line (`Input`) or multi-line (`Textarea`) field. Equivalent
 * to the "Other" affordance promoted to a question of its own.
 *
 * Renders one question at a time — sequencing is the consumer's responsibility.
 * Controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`).
 */

/** Payload handed to `onConfirm`. */
export interface TextPromptResult {
  /** The typed text. */
  text: string;
}

export interface TextPromptProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  /** The question being asked. */
  question: ReactNode;
  /** Optional secondary line under the question. */
  description?: ReactNode;
  /** Optional short header chip (rendered as a Badge). */
  badge?: ReactNode;
  /** Controlled text value. */
  value?: string;
  /** Initial text when uncontrolled. */
  defaultValue?: string;
  /** Fired with the text on every keystroke. */
  onValueChange?: (text: string) => void;
  /** Field placeholder. */
  placeholder?: string;
  /** Render a multi-line Textarea instead of a single-line Input. */
  multiline?: boolean;
  /** Rows for the Textarea when `multiline`. Default 3. */
  rows?: number;
  /** Require non-empty text before Confirm enables. */
  required?: boolean;
  /** Confirm button label. Defaults to "Confirm". Omit `onConfirm` to hide it. */
  confirmLabel?: ReactNode;
  /** Cancel button label. Defaults to "Cancel". Omit `onCancel` to hide it. */
  cancelLabel?: ReactNode;
  /**
   * Pressing Confirm. Receives the typed text. While a returned promise is pending the
   * prompt waits, and a rejection shows its message and keeps the text.
   */
  onConfirm?: (result: TextPromptResult) => unknown;
  /** Pressing Cancel. */
  onCancel?: () => unknown;
}

const TextPrompt = forwardRef<HTMLElement, TextPromptProps>(
  (
    {
      className,
      question,
      description,
      badge,
      value,
      defaultValue,
      onValueChange,
      placeholder,
      multiline = false,
      rows = 3,
      required = false,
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
    const fieldId = `${baseId}-field`;

    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const text = value !== undefined ? value : internalValue;

    const setText = (next: string): void => {
      if (value === undefined) setInternalValue(next);
      onValueChange?.(next);
    };

    const confirmDisabled = required && text.trim().length === 0;

    const confirm = (): void => {
      if (confirmDisabled || !onConfirm) return;
      run(() => onConfirm({ text }));
    };

    return (
      <section
        data-slot="text-prompt"
        ref={ref}
        aria-labelledby={questionId}
        className={cn(
          "border-border bg-card text-card-foreground grid w-full grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border p-5 shadow-md",
          "duration-base ease-out-soft transition-shadow",
          className,
        )}
        {...props}
      >
        <header className="flex items-start justify-between gap-3">
          <Label
            htmlFor={fieldId}
            id={questionId}
            required={required}
            // Block, so that the required mark follows the last word when the question wraps.
            className="font-display text-foreground text-title-md block tracking-tight [&>[aria-hidden]:last-child]:ml-1"
          >
            {question}
          </Label>
          {badge != null ? (
            <Badge
              variant="primary"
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

        {multiline ? (
          <Textarea
            id={fieldId}
            aria-describedby={descriptionId}
            aria-required={required || undefined}
            readOnly={pending}
            rows={rows}
            placeholder={placeholder}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        ) : (
          <Input
            id={fieldId}
            aria-describedby={descriptionId}
            aria-required={required || undefined}
            readOnly={pending}
            placeholder={placeholder}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onEnter(confirm)}
          />
        )}

        {error !== undefined ? (
          <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
            {t("prompt.failed", { reason: error })}
          </p>
        ) : null}
        {onConfirm || onCancel ? (
          <footer className="flex flex-wrap items-center justify-end gap-2">
            {pending ? (
              <p role="status" className="text-body-sm text-muted-foreground mr-auto">
                {t("prompt.sending")}
              </p>
            ) : null}
            {onCancel ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => run(onCancel)}
                aria-disabled={pending || undefined}
                className="aria-disabled:opacity-50"
              >
                {cancelLabel ?? t("prompt.cancel")}
              </Button>
            ) : null}
            {onConfirm ? (
              <Button
                size="sm"
                variant="primary"
                disabled={confirmDisabled}
                onClick={confirm}
                aria-disabled={pending || undefined}
                className="aria-disabled:opacity-50"
              >
                {confirmLabel ?? t("prompt.confirm")}
              </Button>
            ) : null}
          </footer>
        ) : null}
      </section>
    );
  },
);
TextPrompt.displayName = "TextPrompt";

export { TextPrompt };
