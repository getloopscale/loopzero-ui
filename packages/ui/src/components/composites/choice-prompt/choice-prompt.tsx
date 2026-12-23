"use client";

import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { forwardRef, useId, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import {
  digitKeyToIndex,
  isOtherValue,
  OTHER_OPTION_VALUE,
  onEnter,
  type PromptOption,
} from "../../../lib/prompt.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Badge } from "../../primitives/badge/index.js";
import { Button } from "../../primitives/button/index.js";
import { Input } from "../../primitives/input/index.js";
import { Label } from "../../primitives/label/index.js";
import { RadioGroup } from "../../primitives/radio-group/index.js";

/**
 * ChoicePrompt — single-select "ask the user" card for agent surfaces.
 *
 * Mirrors the UX of Claude Code's question card: a question with an optional
 * header chip, a list of options each carrying a label + description, optional
 * number-key shortcuts (terminal-style `1`..`9` selection), an injectable
 * free-text "Other" option, and a side-by-side preview pane when options carry
 * preview content.
 *
 * Renders one question at a time — sequencing across multiple questions is the
 * consumer's responsibility (there is no built-in flow orchestrator).
 *
 * Controlled or uncontrolled: pass `value` + `onValueChange` to control the
 * selection, or `defaultValue` to let the component own it. Same for the Other
 * text via `otherText` / `onOtherTextChange`.
 */

/** Payload handed to `onConfirm`. */
export interface ChoicePromptResult {
  /** The selected option value (or the reserved Other value). */
  value: string;
  /** Present only when the selected value is the synthesized Other option. */
  otherText?: string;
}

export interface ChoicePromptProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  /** The question being asked. */
  question: ReactNode;
  /** Optional secondary line under the question. */
  description?: ReactNode;
  /** Optional short header chip (rendered as a Badge), e.g. "Deploy". */
  badge?: ReactNode;
  /** The selectable options. */
  options: PromptOption[];
  /** Controlled selected value. */
  value?: string;
  /** Initial selected value when uncontrolled. */
  defaultValue?: string;
  /** Fired with the option value whenever the selection changes. */
  onValueChange?: (value: string) => void;
  /** Inject a free-text "Other" option as the last row. */
  allowOther?: boolean;
  /** Label for the Other row. Defaults to "Other". */
  otherLabel?: ReactNode;
  /** Placeholder for the Other text field. Defaults to "Type your answer…". */
  otherPlaceholder?: string;
  /** Controlled Other text. */
  otherText?: string;
  /** Fired with the Other text on every keystroke. */
  onOtherTextChange?: (text: string) => void;
  /** Enable `1`..`9` number-key selection. Default true. */
  enableKeyboardShortcuts?: boolean;
  /** Show the `1`..`9` hint chips next to options. Defaults to the shortcut flag. */
  showNumbers?: boolean;
  /** Confirm button label. Defaults to "Confirm". Omit `onConfirm` to hide it. */
  confirmLabel?: ReactNode;
  /** Cancel button label. Defaults to "Cancel". Omit `onCancel` to hide it. */
  cancelLabel?: ReactNode;
  /**
   * Pressing Confirm. Receives the selection (and Other text when relevant). While a
   * returned promise is pending the prompt waits, and a rejection shows its message and
   * keeps the answer.
   */
  onConfirm?: (result: ChoicePromptResult) => unknown;
  /** Pressing Cancel. */
  onCancel?: () => unknown;
}

const ChoicePrompt = forwardRef<HTMLElement, ChoicePromptProps>(
  (
    {
      className,
      question,
      description,
      badge,
      options,
      value,
      defaultValue,
      onValueChange,
      allowOther = false,
      otherLabel,
      otherPlaceholder,
      otherText,
      onOtherTextChange,
      enableKeyboardShortcuts = true,
      showNumbers,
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
    const optionId = (value_: string): string => `${baseId}-opt-${value_}`;

    const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
    const selected = value !== undefined ? value : internalValue;

    const [internalOther, setInternalOther] = useState("");
    const otherValue = otherText !== undefined ? otherText : internalOther;

    const numbersVisible = showNumbers ?? enableKeyboardShortcuts;
    const hasPreview = options.some((option) => option.preview != null);
    const selectedPreview = options.find((option) => option.value === selected)?.preview;

    const select = (next: string): void => {
      if (value === undefined) setInternalValue(next);
      onValueChange?.(next);
    };

    const setOther = (next: string): void => {
      if (otherText === undefined) setInternalOther(next);
      onOtherTextChange?.(next);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
      if (!enableKeyboardShortcuts || pending) return;
      // Ctrl+1 and the like belong to the browser.
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      // Never hijack digits typed into a form field (e.g. the Other input).
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      const index = digitKeyToIndex(event.key);
      if (index === null || index >= options.length) return;
      const option = options[index];
      if (!option || option.disabled) return;
      event.preventDefault();
      select(option.value);
    };

    const unanswered = !selected || (isOtherValue(selected) && otherValue.trim() === "");

    const confirm = (): void => {
      if (!selected || unanswered || !onConfirm) return;
      run(() =>
        onConfirm(
          isOtherValue(selected) ? { value: selected, otherText: otherValue } : { value: selected },
        ),
      );
    };

    return (
      <section
        data-slot="choice-prompt"
        ref={ref}
        aria-labelledby={questionId}
        onKeyDown={handleKeyDown}
        className={cn(
          "border-border bg-card text-card-foreground grid w-full grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border p-5 shadow-md",
          "duration-base ease-out-soft transition-shadow",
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

        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] gap-5",
            hasPreview && "md:grid-cols-[repeat(2,minmax(0,1fr))]",
          )}
        >
          <RadioGroup
            aria-labelledby={questionId}
            aria-describedby={descriptionId}
            value={selected ?? ""}
            onValueChange={select}
            className="gap-2"
          >
            {options.map((option, index) => (
              <div key={option.value} className="flex items-start gap-3">
                <RadioGroup.Item
                  value={option.value}
                  id={optionId(option.value)}
                  disabled={option.disabled || pending}
                  className="mt-0.5"
                />
                <Label
                  htmlFor={optionId(option.value)}
                  className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-0.5"
                >
                  <span className="text-body-md text-foreground">{option.label}</span>
                  {option.description != null ? (
                    <span className="text-body-sm text-muted-foreground">{option.description}</span>
                  ) : null}
                </Label>
                {numbersVisible && index < 9 ? (
                  <span
                    aria-hidden="true"
                    className="border-border bg-muted text-label text-muted-foreground mt-0.5 shrink-0 rounded border px-1.5 font-mono"
                  >
                    {index + 1}
                  </span>
                ) : null}
              </div>
            ))}

            {options.length === 0 && !allowOther ? (
              <p className="text-body-sm text-muted-foreground [overflow-wrap:anywhere]">
                {t("prompt.empty")}
              </p>
            ) : null}

            {allowOther ? (
              <div className="border-border/40 flex flex-col gap-2 border-t pt-2">
                <div className="flex items-start gap-3">
                  <RadioGroup.Item
                    value={OTHER_OPTION_VALUE}
                    id={optionId(OTHER_OPTION_VALUE)}
                    disabled={pending}
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor={optionId(OTHER_OPTION_VALUE)}
                    className="text-body-md flex-1 cursor-pointer"
                  >
                    {otherLabel ?? t("prompt.otherOption")}
                  </Label>
                </div>
                {isOtherValue(selected) ? (
                  <div className="pl-7">
                    <Input
                      size="sm"
                      aria-label={
                        typeof otherLabel === "string" ? otherLabel : t("prompt.otherOption")
                      }
                      placeholder={otherPlaceholder ?? t("prompt.otherPlaceholder")}
                      readOnly={pending}
                      value={otherValue}
                      onChange={(event) => setOther(event.target.value)}
                      onKeyDown={onEnter(confirm)}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}
          </RadioGroup>

          {hasPreview ? (
            <div className="border-border/60 bg-muted/40 min-w-0 rounded-lg border p-3 [overflow-wrap:anywhere]">
              <p className="text-label-caps text-muted-foreground mb-2 font-sans tracking-wider uppercase">
                {t("prompt.preview")}
              </p>
              {selectedPreview != null ? (
                <div className="text-code-sm text-foreground font-mono [overflow-wrap:anywhere] whitespace-pre-wrap">
                  {selectedPreview}
                </div>
              ) : (
                <p className="text-body-sm text-muted-foreground [overflow-wrap:anywhere]">
                  {t("prompt.previewEmpty")}
                </p>
              )}
            </div>
          ) : null}
        </div>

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
                disabled={unanswered}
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
ChoicePrompt.displayName = "ChoicePrompt";

export { ChoicePrompt };
