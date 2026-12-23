"use client";

import { forwardRef, useId, useState } from "react";
import type { FormEvent, FormHTMLAttributes, ReactNode } from "react";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { cn } from "../../../lib/cn.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { BotFacePicker, type BotFacePickerLabels } from "../../primitives/bot-face-picker/index.js";
import { BotFace } from "../../primitives/bot-face/index.js";
import { Button } from "../../primitives/button/index.js";
import { FormField } from "../../primitives/form-field/index.js";
import { Input } from "../../primitives/input/index.js";
import { Switch } from "../../primitives/switch/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

export interface BotProfile {
  name: string;
  /** One line: what the bot is for. */
  role: string;
  /** How the bot sounds. */
  voice: string;
  instructions: string;
  face: BotFaceLook;
  enabled: boolean;
}

export interface BotProfileFormLabels {
  name: string;
  role: string;
  roleHint: string;
  voice: string;
  voiceHint: string;
  instructions: string;
  enabled: string;
  enabledHint: string;
  save: string;
  saving: string;
  saved: string;
  error: string;
}

const DEFAULT_LABELS: BotProfileFormLabels = {
  name: "Name",
  role: "Role",
  roleHint: "One line saying what the bot is for.",
  voice: "Voice",
  voiceHint: "How it sounds, such as “short and direct”.",
  instructions: "Instructions",
  enabled: "Turned on",
  enabledHint: "A bot that is off keeps its conversation and does not answer.",
  save: "Save",
  saving: "Saving",
  saved: "Saved",
  error: "The changes were not saved",
};

export interface BotProfileFormProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "defaultValue"> {
  /** The saved profile the form starts from. Change `key` to start over with another bot. */
  defaultValue: BotProfile;
  /** Saves the profile. A rejected promise shows its message and keeps what was typed. */
  onSave: (profile: BotProfile) => unknown;
  /** The product's own fields, placed before the button. */
  children?: ReactNode;
  labels?: Partial<BotProfileFormLabels>;
  faceLabels?: Partial<BotFacePickerLabels>;
}

/** BotProfileForm: edits who a bot is, from its face to its instructions. */
const BotProfileForm = forwardRef<HTMLFormElement, BotProfileFormProps>(
  ({ className, defaultValue, onSave, children, labels, faceLabels, ...props }, ref) => {
    const id = useId();
    const text = { ...DEFAULT_LABELS, ...labels };
    const [profile, setProfile] = useState(defaultValue);
    const [saved, setSaved] = useState(false);
    const { pending, error, run } = useAsyncAction();

    const change = (patch: Partial<BotProfile>) => {
      setProfile((current) => ({ ...current, ...patch }));
      setSaved(false);
    };

    async function submit(event: FormEvent) {
      event.preventDefault();
      const next = { ...profile, name: profile.name.trim(), role: profile.role.trim() };
      if (!next.name) return;
      setSaved(false);
      setSaved(await run(() => onSave(next)));
    }

    return (
      <form
        data-slot="bot-profile-form"
        ref={ref}
        onSubmit={submit}
        className={cn("grid min-w-0 gap-6", className)}
        {...props}
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <BotFace
            look={profile.face}
            mood={pending ? "thinking" : profile.enabled ? "idle" : "asleep"}
            seed={defaultValue.name}
            size={96}
            morph
            followPointer
            className="mx-auto sm:mx-0"
          />
          <BotFacePicker
            className="min-w-0 flex-1"
            value={profile.face}
            onChange={(face) => change({ face })}
            disabled={pending}
            labels={faceLabels}
          />
        </div>
        <FormField>
          <FormField.Label required>{text.name}</FormField.Label>
          <FormField.Control>
            <Input
              value={profile.name}
              onChange={(event) => change({ name: event.target.value })}
              maxLength={40}
              required
            />
          </FormField.Control>
        </FormField>
        <FormField>
          <FormField.Label>{text.role}</FormField.Label>
          <FormField.Control>
            <Input
              value={profile.role}
              onChange={(event) => change({ role: event.target.value })}
              maxLength={120}
            />
          </FormField.Control>
          <FormField.Hint>{text.roleHint}</FormField.Hint>
        </FormField>
        <FormField>
          <FormField.Label>{text.voice}</FormField.Label>
          <FormField.Control>
            <Input
              value={profile.voice}
              onChange={(event) => change({ voice: event.target.value })}
              maxLength={300}
            />
          </FormField.Control>
          <FormField.Hint>{text.voiceHint}</FormField.Hint>
        </FormField>
        <FormField>
          <FormField.Label>{text.instructions}</FormField.Label>
          <FormField.Control>
            <Textarea
              value={profile.instructions}
              onChange={(event) => change({ instructions: event.target.value })}
              rows={6}
            />
          </FormField.Control>
        </FormField>
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <label htmlFor={`${id}-enabled`} className="w-fit font-medium text-body-sm">
              {text.enabled}
            </label>
            <p id={`${id}-enabled-hint`} className="text-body-sm text-muted-foreground">
              {text.enabledHint}
            </p>
          </div>
          <Switch
            id={`${id}-enabled`}
            size="lg"
            checked={profile.enabled}
            onCheckedChange={(enabled) => change({ enabled })}
            aria-describedby={`${id}-enabled-hint`}
          />
        </div>
        {children}
        {error ? (
          <p role="alert" className="break-words text-body-sm text-destructive">
            {text.error}: {error}
          </p>
        ) : null}
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending || !profile.name.trim()}>
            {pending ? text.saving : text.save}
          </Button>
          {/* biome-ignore lint/a11y/useSemanticElements: a live region; <output> is meant for the result of a form control */}
          <span role="status" className="text-body-sm text-muted-foreground">
            {saved ? text.saved : null}
          </span>
        </div>
      </form>
    );
  },
);
BotProfileForm.displayName = "BotProfileForm";

export { BotProfileForm };
