"use client";

import { Check } from "lucide-react";
import type { FormEvent, HTMLAttributes } from "react";
import { useId, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { ALL_MODES, type Mode } from "../../../types/mode.js";
import type { Rule, RuleScope, RuleState } from "../../../types/rule.js";
import { Button } from "../../primitives/button/index.js";
import { FormField } from "../../primitives/form-field/index.js";
import { Input } from "../../primitives/input/index.js";
import { Select } from "../../primitives/select/index.js";
import { Switch } from "../../primitives/switch/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

/**
 * RuleEditor — form for creating or editing a Rule (behavior instruction
 * injected into the system prompt).
 */

type RuleDraft = Omit<Rule, "id" | "updatedAt"> & {
  id?: string;
  tags?: string[];
};

interface RuleEditorProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit" | "onChange"> {
  initial?: Partial<Rule>;
  /**
   * Saves the draft. While a returned promise is pending the form waits, and a rejection
   * shows its message and keeps everything that was typed.
   */
  onSave: (draft: RuleDraft) => unknown;
  onCancel?: () => void;
  /** Deletes it. The form waits for a returned promise, and a rejection shows its message. */
  onDelete?: () => unknown;
}

const MODE_LABEL = {
  chat: "editor.chat",
  code: "editor.code",
  infra: "editor.infra",
} as const satisfies Record<Mode, MessageKey>;

const SCOPES = [
  { id: "global", label: "ruleEditor.global" },
  { id: "project", label: "ruleEditor.project" },
] as const satisfies readonly { id: RuleScope; label: MessageKey }[];

export function RuleEditor({
  className,
  initial,
  onSave,
  onCancel,
  onDelete,
  ...formProps
}: RuleEditorProps) {
  const t = useLabels();
  const modesLabelId = useId();
  const saving = useAsyncAction();
  const removing = useAsyncAction();
  const pending = saving.pending || removing.pending;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [scope, setScope] = useState<RuleScope>(initial?.scope ?? "global");
  const [tagsRaw, setTagsRaw] = useState(initial?.tags?.join(", ") ?? "");
  const [enabled, setEnabled] = useState<RuleState>(initial?.state ?? "enabled");
  const [modes, setModes] = useState<Mode[]>(initial?.modes ?? []);

  // Note: state is only seeded once on mount. To reset the form when editing
  // a different rule, use the React `key` pattern at the call site:
  //   <RuleEditor key={rule.id} initial={rule} ... />
  const toggleMode = (m: Mode) =>
    setModes((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  const canSave = title.trim().length > 0 && body.trim().length > 0;
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSave || pending) return;
    removing.clear();
    saving.run(() =>
      onSave({
        id: initial?.id,
        title: title.trim(),
        body: body.trim(),
        scope,
        state: enabled,
        tags: tagsRaw
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean),
        modes: modes.length > 0 ? modes : undefined,
      }),
    );
  };
  const handleDelete = () => {
    if (pending) return;
    saving.clear();
    removing.run(() => onDelete?.());
  };

  return (
    <form
      data-slot="rule-editor"
      onSubmit={handleSubmit}
      aria-busy={pending || undefined}
      className={cn("flex h-full flex-col gap-4", className)}
      {...formProps}
    >
      <FormField>
        <FormField.Label required>{t("ruleEditor.title")}</FormField.Label>
        <FormField.Control>
          <Input
            readOnly={pending}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("ruleEditor.titlePlaceholder")}
            required
          />
        </FormField.Control>
        <FormField.Hint>{t("ruleEditor.titleHint")}</FormField.Hint>
      </FormField>

      <FormField className="flex-1">
        <FormField.Label required>{t("ruleEditor.body")}</FormField.Label>
        <FormField.Control>
          <Textarea
            readOnly={pending}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={8}
            placeholder={t("ruleEditor.bodyPlaceholder")}
            required
            className="text-code-sm min-h-[12rem] flex-1 font-mono"
          />
        </FormField.Control>
        <FormField.Hint>{t("ruleEditor.bodyHint")}</FormField.Hint>
      </FormField>

      <div className="grid gap-3 sm:grid-cols-2">
        <FormField>
          <FormField.Label>{t("ruleEditor.scope")}</FormField.Label>
          <Select
            disabled={pending}
            value={scope}
            onValueChange={(v) => {
              // Re-audit Issue 7: narrow Select string value against
              // SCOPES.id before casting. Silent no-op for unknown.
              const next = SCOPES.find((s) => s.id === v);
              if (next) setScope(next.id);
            }}
          >
            <FormField.Control>
              <Select.Trigger aria-label={t("ruleEditor.selectScope")}>
                <Select.Value />
              </Select.Trigger>
            </FormField.Control>
            <Select.Content>
              {SCOPES.map((s) => (
                <Select.Item key={s.id} value={s.id}>
                  {t(s.label)}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </FormField>
        <FormField>
          <FormField.Label>{t("ruleEditor.tags")}</FormField.Label>
          <FormField.Control>
            <Input
              readOnly={pending}
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder={t("ruleEditor.tagsPlaceholder")}
            />
          </FormField.Control>
        </FormField>
      </div>

      <FormField>
        <FormField.Label id={modesLabelId} htmlFor={undefined}>
          {t("editor.modes")}
        </FormField.Label>
        <FormField.Control>
          <fieldset
            aria-labelledby={modesLabelId}
            disabled={pending}
            className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
          >
            {ALL_MODES.map((m) => {
              const on = modes.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMode(m)}
                  aria-pressed={on}
                  className={cn(
                    "text-body-sm inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full border px-3 py-0.5 text-left font-mono [overflow-wrap:anywhere] transition-colors",
                    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    on
                      ? "border-primary bg-card text-primary"
                      : "border-muted-foreground/75 bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {on ? <Check className="size-3.5 shrink-0" aria-hidden="true" /> : null}
                  {t(MODE_LABEL[m])}
                </button>
              );
            })}
          </fieldset>
        </FormField.Control>
        <FormField.Hint>
          {modes.length === 0
            ? t("editor.modesApplied")
            : t("editor.modesOnly", { modes: modes.map((m) => t(MODE_LABEL[m])).join(", ") })}
        </FormField.Hint>
      </FormField>

      <div className="flex items-center gap-3">
        <Switch
          checked={enabled === "enabled"}
          onCheckedChange={(v) => setEnabled(v ? "enabled" : "disabled")}
          aria-label={t("editor.enabled")}
          disabled={pending}
        />
        <span className="text-body-sm text-muted-foreground min-w-0 [overflow-wrap:anywhere]">
          {enabled === "enabled" ? t("ruleEditor.enabledHint") : t("ruleEditor.disabledHint")}
        </span>
      </div>

      {saving.error !== undefined ? (
        <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
          {t("editor.saveFailed", { reason: saving.error })}
        </p>
      ) : null}
      {removing.error !== undefined ? (
        <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
          {t("editor.deleteFailed", { reason: removing.error })}
        </p>
      ) : null}
      <footer className="border-border/40 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <div>
          {onDelete ? (
            <Button
              type="button"
              variant="ghost"
              onClick={handleDelete}
              aria-disabled={pending || undefined}
              className="aria-disabled:opacity-50"
            >
              {removing.pending ? t("editor.deleting") : t("editor.delete")}
            </Button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onCancel ? (
            <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
              {t("editor.cancel")}
            </Button>
          ) : null}
          <Button
            type="submit"
            disabled={!canSave}
            aria-disabled={pending || undefined}
            className="aria-disabled:opacity-50"
          >
            {saving.pending
              ? t("editor.saving")
              : initial?.id
                ? t("editor.save")
                : t("ruleEditor.create")}
          </Button>
        </div>
      </footer>
    </form>
  );
}
