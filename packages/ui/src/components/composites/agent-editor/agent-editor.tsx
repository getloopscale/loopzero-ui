"use client";

import { Check } from "lucide-react";
import type { FormEvent, HTMLAttributes } from "react";
import { useId, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { ALL_MODES, type Mode } from "../../../types/mode.js";
import type { AgentProfileDescriptor } from "../../primitives/agent-profile/index.js";
import { Button } from "../../primitives/button/index.js";
import { FormField } from "../../primitives/form-field/index.js";
import { Input } from "../../primitives/input/index.js";
import { Select } from "../../primitives/select/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

/**
 * AgentEditor — form for creating or editing an Agent persona.
 */

export interface AgentDraft extends Omit<AgentProfileDescriptor, "id"> {
  id?: string;
  systemPrompt?: string;
  model?: string;
  allowedTools?: string[];
  skillIds?: string[];
  /** Modes this agent is visible in. Omit / empty = global (all modes). */
  modes?: Mode[];
}

interface AgentEditorProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit" | "onChange"> {
  initial?: Partial<AgentDraft>;
  models?: Array<{ id: string; label: string }>;
  skills?: Array<{ id: string; label: string }>;
  /**
   * Saves the draft. While a returned promise is pending the form waits, and a rejection
   * shows its message and keeps everything that was typed.
   */
  onSave: (draft: AgentDraft) => unknown;
  onCancel?: () => void;
  /** Deletes it. The form waits for a returned promise, and a rejection shows its message. */
  onDelete?: () => unknown;
}

const MODE_LABEL = {
  chat: "editor.chat",
  code: "editor.code",
  infra: "editor.infra",
} as const satisfies Record<Mode, MessageKey>;

const TONES = [
  { id: "primary", label: "agentEditor.primary" },
  { id: "accent", label: "agentEditor.accent" },
  { id: "success", label: "agentEditor.success" },
  { id: "warning", label: "agentEditor.warning" },
  { id: "info", label: "agentEditor.info" },
  { id: "muted", label: "agentEditor.muted" },
] as const satisfies readonly {
  id: NonNullable<AgentProfileDescriptor["tone"]>;
  label: MessageKey;
}[];

export function AgentEditor({
  className,
  initial,
  models,
  skills,
  onSave,
  onCancel,
  onDelete,
  ...formProps
}: AgentEditorProps) {
  const t = useLabels();
  const modesLabelId = useId();
  const saving = useAsyncAction();
  const removing = useAsyncAction();
  const pending = saving.pending || removing.pending;
  const skillsLabelId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [initials, setInitials] = useState(initial?.initials ?? "");
  const [description, setDescription] = useState(
    typeof initial?.description === "string" ? initial.description : "",
  );
  const [tone, setTone] = useState<NonNullable<AgentProfileDescriptor["tone"]>>(
    initial?.tone ?? "primary",
  );
  const [model, setModel] = useState<string>(initial?.model ?? models?.[0]?.id ?? "");
  const [systemPrompt, setSystemPrompt] = useState(initial?.systemPrompt ?? "");
  const [allowedToolsRaw, setAllowedToolsRaw] = useState(initial?.allowedTools?.join(", ") ?? "");
  const [skillsSelected, setSkillsSelected] = useState<Set<string>>(
    new Set(initial?.skillIds ?? []),
  );
  const [modes, setModes] = useState<Mode[]>(initial?.modes ?? []);

  // Note: state is only seeded once on mount. To reset the form when editing a
  // different agent, use the React `key` pattern at the call site:
  //   <AgentEditor key={agent.id} initial={agent} ... />
  // This is the idiomatic React way (over a useEffect that watches prop deltas
  // and writes setters) — it guarantees a clean component instance per entity.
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
        initials: initials.trim() || undefined,
        description: description.trim() || undefined,
        tone,
        model: model || undefined,
        systemPrompt: systemPrompt.trim() || undefined,
        allowedTools: allowedToolsRaw
          .split(",")
          .map((tool) => tool.trim())
          .filter(Boolean),
        skillIds: Array.from(skillsSelected),
        modes: modes.length > 0 ? modes : undefined,
      }),
    );
  };
  const handleDelete = () => {
    if (pending) return;
    saving.clear();
    removing.run(() => onDelete?.());
  };

  const toggleSkill = (id: string) => {
    setSkillsSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <form
      data-slot="agent-editor"
      onSubmit={handleSubmit}
      aria-busy={pending || undefined}
      className={cn("flex h-full flex-col gap-4", className)}
      {...formProps}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <FormField>
          <FormField.Label required>{t("editor.name")}</FormField.Label>
          <FormField.Control>
            <Input
              readOnly={pending}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("agentEditor.namePlaceholder")}
              required
            />
          </FormField.Control>
        </FormField>
        <FormField className="w-24">
          <FormField.Label>{t("agentEditor.initials")}</FormField.Label>
          <FormField.Control>
            <Input
              readOnly={pending}
              value={initials}
              onChange={(e) => setInitials(e.target.value.slice(0, 2).toUpperCase())}
              placeholder="CO"
              maxLength={2}
              className="text-center font-mono uppercase"
            />
          </FormField.Control>
        </FormField>
      </div>

      <FormField>
        <FormField.Label>{t("editor.description")}</FormField.Label>
        <FormField.Control>
          <Input
            readOnly={pending}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t("agentEditor.descriptionPlaceholder")}
          />
        </FormField.Control>
      </FormField>

      <div className="grid gap-3 sm:grid-cols-2">
        <FormField>
          <FormField.Label>{t("agentEditor.tone")}</FormField.Label>
          <Select
            disabled={pending}
            value={tone}
            onValueChange={(v) => {
              // Re-audit Issue 7: narrow the string `v` against TONES.id
              // values before casting. Radix Select guarantees `v` is one
              // of the Select.Item values declared below, but adding the
              // runtime guard keeps the type narrowing explicit and
              // surfaces invalid future configurations as no-ops instead
              // of silently writing a bad state.
              const next = TONES.find((option) => option.id === v);
              if (next) setTone(next.id);
            }}
          >
            <FormField.Control>
              <Select.Trigger aria-label={t("agentEditor.selectTone")}>
                <Select.Value />
              </Select.Trigger>
            </FormField.Control>
            <Select.Content>
              {TONES.map((option) => (
                <Select.Item key={option.id} value={option.id}>
                  {t(option.label)}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </FormField>
        {models && models.length > 0 ? (
          <FormField>
            <FormField.Label>{t("agentEditor.model")}</FormField.Label>
            <Select disabled={pending} value={model} onValueChange={setModel}>
              <FormField.Control>
                <Select.Trigger aria-label={t("agentEditor.selectModel")}>
                  <Select.Value />
                </Select.Trigger>
              </FormField.Control>
              <Select.Content>
                {models.map((m) => (
                  <Select.Item key={m.id} value={m.id}>
                    {m.label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select>
          </FormField>
        ) : null}
      </div>

      <FormField className="flex-1">
        <FormField.Label>{t("agentEditor.systemPrompt")}</FormField.Label>
        <FormField.Control>
          <Textarea
            readOnly={pending}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={6}
            placeholder={t("agentEditor.systemPromptPlaceholder")}
            className="text-code-sm min-h-[10rem] flex-1 font-mono"
          />
        </FormField.Control>
        <FormField.Hint>{t("agentEditor.systemPromptHint")}</FormField.Hint>
      </FormField>

      <FormField>
        <FormField.Label>{t("editor.allowedTools")}</FormField.Label>
        <FormField.Control>
          <Input
            readOnly={pending}
            value={allowedToolsRaw}
            onChange={(e) => setAllowedToolsRaw(e.target.value)}
            placeholder="Read, Edit, Bash"
          />
        </FormField.Control>
      </FormField>

      {skills && skills.length > 0 ? (
        <FormField>
          <FormField.Label id={skillsLabelId} htmlFor={undefined}>
            {t("agentEditor.skills")}
          </FormField.Label>
          <FormField.Control>
            <fieldset
              aria-labelledby={skillsLabelId}
              disabled={pending}
              className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
            >
              {skills.map((s) => {
                const on = skillsSelected.has(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSkill(s.id)}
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
                    {s.label}
                  </button>
                );
              })}
            </fieldset>
          </FormField.Control>
        </FormField>
      ) : null}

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
            ? t("editor.modesAvailable")
            : t("editor.modesOnly", { modes: modes.map((m) => t(MODE_LABEL[m])).join(", ") })}
        </FormField.Hint>
      </FormField>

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
                : t("agentEditor.create")}
          </Button>
        </div>
      </footer>
    </form>
  );
}
