"use client";

import type { FormEvent, HTMLAttributes, ReactNode } from "react";
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { useFocusAfterRemoval } from "../../../lib/bot-face/use-kept-focus.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Button } from "../../primitives/button/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";
import { Textarea } from "../../primitives/textarea/index.js";
import { BotListStatus } from "../bot-roster/bot-list-status.js";
import { ConfirmAction } from "../bot-roster/confirm-action.js";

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
  loading?: string;
  loadError?: string;
  retry?: string;
  emptyTitle: string;
  emptyDescription: string;
}

const defaultLabels = (t: ReturnType<typeof useLabels>): BotMemoryListLabels => ({
  list: t("botMemoryList.list"),
  edit: t("botMemoryList.edit"),
  field: t("botMemoryList.field"),
  save: t("bot.save"),
  saving: t("bot.saving"),
  cancel: t("bot.cancel"),
  saveError: t("botMemoryList.saveError"),
  forget: t("botMemoryList.forget"),
  forgetTitle: t("botMemoryList.forgetTitle"),
  forgetConfirm: t("botMemoryList.forget"),
  forgetting: t("botMemoryList.forgetting"),
  forgetCancel: t("bot.keep"),
  forgetError: t("botMemoryList.forgetError"),
  loading: t("botMemoryList.loading"),
  loadError: t("botMemoryList.loadError"),
  retry: t("bot.retry"),
  emptyTitle: t("botMemoryList.emptyTitle"),
  emptyDescription: t("botMemoryList.emptyDescription"),
});

export interface BotMemoryListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  memories: BotMemory[];
  /** Each action shows its button when it is given, waits for the promise and shows a rejection. */
  onEdit?: (id: string, text: string) => unknown;
  onForget?: (id: string) => unknown;
  loading?: boolean;
  /** Why the list did not load. Shown in place of the list. */
  error?: string;
  onRetry?: () => void;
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
  const { pending, error, run } = useBotAction();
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
      <ActionError what={text.saveError} reason={error} />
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
      <div className="grid min-w-0 flex-1 basis-60 grid-cols-1 gap-1">
        <p id={id} className="text-body-md whitespace-pre-wrap">
          {memory.text}
        </p>
        {memory.source || memory.learnedAt ? (
          <p className="text-body-sm text-muted-foreground flex flex-wrap gap-x-3">
            {memory.source ? <span>{memory.source}</span> : null}{" "}
            {memory.learnedAt ? <span>{memory.learnedAt}</span> : null}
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
            <ConfirmAction
              label={text.forget}
              describedBy={id}
              title={text.forgetTitle}
              description={memory.text}
              confirm={text.forgetConfirm}
              confirming={text.forgetting}
              cancel={text.forgetCancel}
              failed={text.forgetError}
              onConfirm={() => onForget(memory.id)}
            />
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** BotMemoryList: what a bot remembers, for the person to correct or make it forget. */
const BotMemoryList = forwardRef<HTMLDivElement, BotMemoryListProps>(
  ({ className, memories, loading, error, onRetry, onEdit, onForget, labels, ...props }, ref) => {
    const text = { ...defaultLabels(useLabels()), ...labels };
    const { root, removing } = useFocusAfterRemoval(memories.map((memory) => memory.id));
    useImperativeHandle(ref, () => root.current as HTMLDivElement, [root]);
    return (
      <div
        data-slot="bot-memory-list"
        ref={root}
        tabIndex={-1}
        className={cn("min-w-0 [overflow-wrap:anywhere] outline-none", className)}
        {...props}
      >
        {error || loading ? (
          <BotListStatus
            error={error}
            onRetry={onRetry}
            text={{
              loading: text.loading ?? "",
              error: text.loadError ?? "",
              retry: text.retry ?? "",
            }}
          />
        ) : memories.length === 0 ? (
          <EmptyState
            title={text.emptyTitle}
            description={text.emptyDescription}
            className="border-0 bg-transparent px-4 py-8"
          />
        ) : (
          <ul aria-label={text.list} className="divide-border divide-y">
            {memories.map((memory) => (
              <MemoryRow
                key={memory.id}
                memory={memory}
                onEdit={onEdit}
                onForget={
                  onForget &&
                  ((id) => {
                    removing(id);
                    return onForget(id);
                  })
                }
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
