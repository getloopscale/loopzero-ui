"use client";

import { Check } from "lucide-react";
import type { FormEvent, HTMLAttributes } from "react";
import { useId, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { ALL_MODES, type Mode } from "../../../types/mode.js";
import { Button } from "../../primitives/button/index.js";
import { FormField } from "../../primitives/form-field/index.js";
import { Input } from "../../primitives/input/index.js";
import { Select } from "../../primitives/select/index.js";
import type { Skill, SkillSource, SkillState } from "../../primitives/skill-card/index.js";
import { Switch } from "../../primitives/switch/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

/**
 * SkillEditor — form for creating or editing a Skill.
 */

type SkillDraft = Omit<Skill, "id"> & {
  id?: string;
  instructions?: string;
};

const OPTIONAL_FIELDS = ["source", "allowedTools", "triggers", "modes", "state"] as const;

/** A field an app can leave out. Name, description and instructions always show. */
type SkillEditorField = (typeof OPTIONAL_FIELDS)[number];

interface SkillEditorProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit" | "onChange"> {
  initial?: Partial<Skill> & { instructions?: string };
  /**
   * The optional fields to show. Default: all of them. A hidden field keeps in the draft
   * the value `initial` gave it, or its default.
   */
  fields?: readonly SkillEditorField[];
  /**
   * Saves the draft. While a returned promise is pending the form waits, and a rejection
   * shows its message and keeps everything that was typed.
   */
  onSave: (draft: SkillDraft) => unknown;
  onCancel?: () => void;
  /** Deletes it. The form waits for a returned promise, and a rejection shows its message. */
  onDelete?: () => unknown;
}

const MODE_LABEL = {
  chat: "editor.chat",
  code: "editor.code",
  infra: "editor.infra",
} as const satisfies Record<Mode, MessageKey>;

const SOURCES = [
  { id: "user", label: "skillEditor.user" },
  { id: "project", label: "skillEditor.project" },
  { id: "plugin", label: "skillEditor.plugin" },
  { id: "builtin", label: "skillEditor.builtin" },
] as const satisfies readonly { id: SkillSource; label: MessageKey }[];

export function SkillEditor({
  className,
  initial,
  fields = OPTIONAL_FIELDS,
  onSave,
  onCancel,
  onDelete,
  ...formProps
}: SkillEditorProps) {
  const t = useLabels();
  const modesLabelId = useId();
  const saving = useAsyncAction();
  const removing = useAsyncAction();
  const pending = saving.pending || removing.pending;
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(
    typeof initial?.description === "string" ? initial.description : "",
  );
  const [instructions, setInstructions] = useState(initial?.instructions ?? "");
  const [source, setSource] = useState<SkillSource>(initial?.source ?? "user");
  const [allowedToolsRaw, setAllowedToolsRaw] = useState(initial?.allowedTools?.join(", ") ?? "");
  const [triggersRaw, setTriggersRaw] = useState(initial?.triggers?.join(", ") ?? "");
  const [enabled, setEnabled] = useState<SkillState>(initial?.state ?? "enabled");
  const [modes, setModes] = useState<Mode[]>(initial?.modes ?? []);

  // Note: state is only seeded once on mount. To reset the form when editing
  // a different skill, use the React `key` pattern at the call site:
  //   <SkillEditor key={skill.id} initial={skill} ... />
  const toggleMode = (m: Mode) =>
    setModes((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  const canSave = name.trim().length > 0;
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSave || pending) return;
    removing.clear();
    saving.run(() =>
      onSave({
        id: initial?.id,
        name: name.trim(),
        description: description.trim() || undefined,
        instructions: instructions.trim() || undefined,
        source,
        state: enabled,
        allowedTools: allowedToolsRaw
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean),
        triggers: triggersRaw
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
      data-slot="skill-editor"
      onSubmit={handleSubmit}
      aria-busy={pending || undefined}
      className={cn("flex h-full flex-col gap-4", className)}
      {...formProps}
    >
      <FormField>
        <FormField.Label required>{t("editor.name")}</FormField.Label>
        <FormField.Control>
          <Input
            readOnly={pending}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="diff-explainer"
            required
          />
        </FormField.Control>
        <FormField.Hint>{t("skillEditor.nameHint")}</FormField.Hint>
      </FormField>

      <FormField>
        <FormField.Label>{t("editor.description")}</FormField.Label>
        <FormField.Control>
          <Input
            readOnly={pending}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t("skillEditor.descriptionPlaceholder")}
          />
        </FormField.Control>
      </FormField>

      <FormField className="flex-1">
        <FormField.Label>{t("skillEditor.instructions")}</FormField.Label>
        <FormField.Control>
          <Textarea
            readOnly={pending}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={6}
            placeholder={t("skillEditor.instructionsPlaceholder")}
            className="text-code-sm min-h-[10rem] flex-1 font-mono"
          />
        </FormField.Control>
        <FormField.Hint>{t("skillEditor.instructionsHint")}</FormField.Hint>
      </FormField>

      {fields.includes("source") || fields.includes("allowedTools") ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.includes("source") ? (
            <FormField>
              <FormField.Label>{t("skillEditor.source")}</FormField.Label>
              <Select
                disabled={pending}
                value={source}
                onValueChange={(v) => {
                  // Re-audit Issue 7: narrow Select string value against
                  // SOURCES.id before casting. Silent no-op for unknown.
                  const next = SOURCES.find((s) => s.id === v);
                  if (next) setSource(next.id);
                }}
              >
                <FormField.Control>
                  <Select.Trigger aria-label={t("skillEditor.selectSource")}>
                    <Select.Value />
                  </Select.Trigger>
                </FormField.Control>
                <Select.Content>
                  {SOURCES.map((s) => (
                    <Select.Item key={s.id} value={s.id}>
                      {t(s.label)}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select>
            </FormField>
          ) : null}
          {fields.includes("allowedTools") ? (
            <FormField>
              <FormField.Label>{t("editor.allowedTools")}</FormField.Label>
              <FormField.Control>
                <Input
                  readOnly={pending}
                  value={allowedToolsRaw}
                  onChange={(e) => setAllowedToolsRaw(e.target.value)}
                  placeholder="Read, Grep, Bash"
                />
              </FormField.Control>
            </FormField>
          ) : null}
        </div>
      ) : null}

      {fields.includes("triggers") ? (
        <FormField>
          <FormField.Label>{t("skillEditor.triggers")}</FormField.Label>
          <FormField.Control>
            <Input
              readOnly={pending}
              value={triggersRaw}
              onChange={(e) => setTriggersRaw(e.target.value)}
              placeholder={t("skillEditor.triggersPlaceholder")}
            />
          </FormField.Control>
          <FormField.Hint>{t("skillEditor.triggersHint")}</FormField.Hint>
        </FormField>
      ) : null}

      {fields.includes("modes") ? (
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
                      "text-body-sm inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full border px-3 py-0.5 text-left [overflow-wrap:anywhere] transition-colors",
                      "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                      "disabled:cursor-not-allowed disabled:opacity-50",
                      on
                        ? "border-primary bg-card text-primary"
                        : "border-muted-foreground/35 bg-card text-muted-foreground hover:text-foreground",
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
              ? t("editor.modesAvailable")
              : t("editor.modesOnly", { modes: modes.map((m) => t(MODE_LABEL[m])).join(", ") })}
          </FormField.Hint>
        </FormField>
      ) : null}

      {fields.includes("state") ? (
        <div className="flex items-center gap-3">
          <Switch
            checked={enabled === "enabled"}
            onCheckedChange={(v) => setEnabled(v ? "enabled" : "disabled")}
            aria-label={t("editor.enabled")}
            disabled={pending}
          />
          <span className="text-body-sm text-muted-foreground min-w-0 [overflow-wrap:anywhere]">
            {enabled === "enabled" ? t("skillEditor.enabledHint") : t("skillEditor.disabledHint")}
          </span>
        </div>
      ) : null}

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
      <footer className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-4">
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
                : t("skillEditor.create")}
          </Button>
        </div>
      </footer>
    </form>
  );
}
