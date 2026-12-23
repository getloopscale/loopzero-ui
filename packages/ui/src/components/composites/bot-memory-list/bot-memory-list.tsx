"use client";

import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { FormEvent, HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Button } from "../../primitives/button/index.js";
import { Dialog } from "../../primitives/dialog/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";
import { Textarea } from "../../primitives/textarea/index.js";

export interface BotMemory {
  id: string;
  /** What the bot remembers, in one sentence. */
  text: string;
  /** Where it learned that: "Conversation about the launch". */
  source?: string;
  /** When it learned that, already formatted. */
  learnedAt?: ReactNode;
}

export interface BotMemoryListLabels {
  /** Accessible name of the list. */
  list: string;
  edit: string;
  /** Accessible name of the field while a memory is edited. */
  field: string;
  save: string;
  saving: string;
  cancel: string;
  saveError: string;
  forget: string;
  forgetTitle: string;
  forgetConfirm: string;
  forgetting: string;
  forgetCancel: string;
  forgetError: string;
  emptyTitle: string;
  emptyDescription: string;
}

const DEFAULT_LABELS: BotMemoryListLabels = {
  list: "What the bot remembers",
  edit: "Edit",
  field: "Memory",
  save: "Save",
  saving: "Saving",
  cancel: "Cancel",
  saveError: "The memory was not saved",
  forget: "Forget",
  forgetTitle: "Forget this?",
  forgetConfirm: "Forget",
  forgetting: "Forgetting",
  forgetCancel: "Keep it",
  forgetError: "The memory was not forgotten",
  emptyTitle: "Nothing remembered yet",
  emptyDescription: "What the bot learns from the conversations shows up here.",
};

export interface BotMemoryListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  memories: BotMemory[];
  /** Each action shows its button when it is given, waits for the promise and shows a rejection. */
  onEdit?: (id: string, text: string) => unknown;
  onForget?: (id: string) => unknown;
  labels?: Partial<BotMemoryListLabels>;
}

function EditMemory({
  memory,
  onSave,
  onClose,
  text,
}: {
  memory: BotMemory;
  onSave: (text: string) => unknown;
  onClose: () => void;
  text: BotMemoryListLabels;
}) {
  const [draft, setDraft] = useState(memory.text);
  const field = useRef<HTMLTextAreaElement>(null);
  const { pending, error, run } = useAsyncAction();
  useEffect(() => field.current?.focus(), []);

  async function save(event: FormEvent) {
    event.preventDefault();
    const next = draft.trim();
    if (!next) return;
    if (next === memory.text || (await run(() => onSave(next)))) onClose();
  }

  return (
    <form onSubmit={save} className="grid min-w-0 gap-2">
      <Textarea
        ref={field}
        aria-label={text.field}
        rows={2}
        maxLength={2000}
        value={draft}
        disabled={pending}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || pending) return;
          // Inside a dialog, Escape closes the field and leaves the dialog open.
          event.stopPropagation();
          onClose();
        }}
      />
      {error ? (
        <p role="alert" className="break-words text-body-sm text-destructive">
          {text.saveError}: {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={pending || draft.trim() === ""}>
          {pending ? text.saving : text.save}
        </Button>
        <Button size="sm" variant="ghost" disabled={pending} onClick={onClose}>
          {text.cancel}
        </Button>
      </div>
    </form>
  );
}

function ForgetMemory({
  memory,
  describedBy,
  onForget,
  text,
}: {
  memory: BotMemory;
  describedBy: string;
  onForget: () => unknown;
  text: BotMemoryListLabels;
}) {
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
        <Button size="sm" variant="ghost" aria-describedby={describedBy}>
          {text.forget}
        </Button>
      </Dialog.Trigger>
      <Dialog.Content role="alertdialog" hideCloseButton className="w-[calc(100%-2rem)] max-w-md">
        <Dialog.Header>
          <Dialog.Title>{text.forgetTitle}</Dialog.Title>
          <Dialog.Description className="break-words">{memory.text}</Dialog.Description>
        </Dialog.Header>
        {error ? (
          <p role="alert" className="break-words px-6 text-body-sm text-destructive">
            {text.forgetError}: {error}
          </p>
        ) : null}
        <Dialog.Footer>
          <Button variant="secondary" disabled={pending} onClick={() => change(false)}>
            {text.forgetCancel}
          </Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={async () => {
              if (await run(onForget)) setOpen(false);
            }}
          >
            {pending ? text.forgetting : text.forgetConfirm}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  );
}

function MemoryRow({
  memory,
  onEdit,
  onForget,
  text,
}: { memory: BotMemory; text: BotMemoryListLabels } & Pick<
  BotMemoryListProps,
  "onEdit" | "onForget"
>) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const returning = useRef(false);
  useEffect(() => {
    if (!editing && returning.current) editButton.current?.focus();
    returning.current = editing;
  }, [editing]);

  if (editing && onEdit) {
    return (
      <li className="py-4">
        <EditMemory
          memory={memory}
          onSave={(next) => onEdit(memory.id, next)}
          onClose={() => setEditing(false)}
          text={text}
        />
      </li>
    );
  }
  return (
    <li className="flex min-w-0 flex-wrap items-start gap-x-4 gap-y-2 py-4">
      <div className="grid min-w-0 flex-1 basis-60 gap-1">
        <p id={id} className="whitespace-pre-wrap break-words text-body-md">
          {memory.text}
        </p>
        {memory.source || memory.learnedAt ? (
          <p className="break-words text-body-sm text-muted-foreground">
            {memory.source}
            {memory.source && memory.learnedAt ? " · " : null}
            {memory.learnedAt}
          </p>
        ) : null}
      </div>
      {onEdit || onForget ? (
        <div className="-ml-3 flex shrink-0 gap-1 sm:ml-0">
          {onEdit ? (
            <Button
              ref={editButton}
              size="sm"
              variant="ghost"
              aria-describedby={id}
              onClick={() => setEditing(true)}
            >
              {text.edit}
            </Button>
          ) : null}
          {onForget ? (
            <ForgetMemory
              memory={memory}
              describedBy={id}
              onForget={() => onForget(memory.id)}
              text={text}
            />
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** BotMemoryList: what a bot remembers, for the person to correct or make it forget. */
const BotMemoryList = forwardRef<HTMLDivElement, BotMemoryListProps>(
  ({ className, memories, onEdit, onForget, labels, ...props }, ref) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    return (
      <div data-slot="bot-memory-list" ref={ref} className={cn("min-w-0", className)} {...props}>
        {memories.length === 0 ? (
          <EmptyState
            title={text.emptyTitle}
            description={text.emptyDescription}
            className="border-0 bg-transparent px-4 py-8"
          />
        ) : (
          <ul aria-label={text.list} className="divide-y divide-border">
            {memories.map((memory) => (
              <MemoryRow
                key={memory.id}
                memory={memory}
                onEdit={onEdit}
                onForget={onForget}
                text={text}
              />
            ))}
          </ul>
        )}
      </div>
    );
  },
);
BotMemoryList.displayName = "BotMemoryList";

export { BotMemoryList };
