"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Download, Loader2 } from "lucide-react";
import { forwardRef, useEffect, useId, useState } from "react";

import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { ModalContent } from "../../../lib/modal-content.client.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

/**
 * ExportChatDialog — modal letting users export a chat session in selectable
 * formats. Async-aware: `onExport` returning a Promise disables the button
 * until resolution, and a rejected one keeps the dialog open with the reason.
 *
 * Controlled. Consumer renders the trigger and toggles `open`.
 */

export type ExportFormat = "markdown" | "json" | "jsonl" | "sharegpt";

export interface ExportChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (format: ExportFormat) => void | Promise<void>;
  availableFormats?: ExportFormat[];
  sessionLabel?: string;
  className?: string;
  "data-testid"?: string;
}

const FORMAT_KEY = {
  markdown: "exportChatDialog.markdown",
  json: "exportChatDialog.json",
  jsonl: "exportChatDialog.jsonl",
  sharegpt: "exportChatDialog.sharegpt",
} as const satisfies Record<ExportFormat, MessageKey>;

const DEFAULT_FORMATS: ExportFormat[] = ["markdown", "json", "jsonl", "sharegpt"];

/** The look of `Button`, which a primitive does not import. */
const BUTTON = cn(
  "text-body-sm inline-flex h-[var(--loopscale-control-h,2rem)] items-center gap-2 rounded-lg px-3 font-sans font-medium transition-colors",
  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
  "disabled:pointer-events-none disabled:opacity-50",
);

export const ExportChatDialog = forwardRef<HTMLDivElement, ExportChatDialogProps>(
  (
    {
      open,
      onOpenChange,
      onExport,
      availableFormats = DEFAULT_FORMATS,
      sessionLabel,
      className,
      "data-testid": dataTestId,
    },
    ref,
  ) => {
    const [chosenFormat, setFormat] = useState<ExportFormat>(availableFormats[0] ?? "markdown");
    const { pending: exporting, error, run, clear } = useAsyncAction();
    const t = useLabels();
    const radioName = useId();
    // The choice is kept across renders while `availableFormats` can change, so a choice the
    // list no longer offers falls back to the first format it does offer.
    const format = availableFormats.includes(chosenFormat)
      ? chosenFormat
      : (availableFormats[0] ?? chosenFormat);

    // The component outlives a closed dialog, so an old failure would greet the next opening.
    useEffect(() => {
      if (!open) clear();
    }, [open, clear]);

    const close = () => {
      if (!exporting) onOpenChange(false);
    };

    const handleExport = async () => {
      if (await run(() => onExport(format))) onOpenChange(false);
    };

    return (
      <DialogPrimitive.Root open={open} onOpenChange={close}>
        <DialogPrimitive.Portal>
          {/* It fills the screen, as the backdrop of its own card. */}
          <ModalContent
            data-slot="export-chat-dialog"
            ref={ref}
            aria-modal="true"
            aria-describedby={undefined}
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
            className={cn(
              "bg-background/80 fixed inset-0 z-50 flex items-center justify-center p-4",
              className,
            )}
            data-testid={dataTestId ?? "export-chat-dialog"}
          >
            <div className="border-border bg-card text-card-foreground max-h-full w-full max-w-sm overflow-y-auto rounded-2xl border p-6 [overflow-wrap:anywhere] shadow-lg">
              <DialogPrimitive.Title className="font-display text-foreground text-title-lg tracking-tight">
                {t("exportChatDialog.title")}
                {sessionLabel !== undefined && sessionLabel.length > 0 && (
                  <span className="text-muted-foreground text-label ml-2 font-mono tracking-normal">
                    {sessionLabel}
                  </span>
                )}
              </DialogPrimitive.Title>

              {availableFormats.length === 0 ? (
                <p className="text-body-sm text-muted-foreground mt-3">
                  {t("exportChatDialog.empty")}
                </p>
              ) : (
                <fieldset className="mt-3 space-y-1">
                  <legend className="sr-only">{t("exportChatDialog.format")}</legend>
                  {availableFormats.map((f) => (
                    <label
                      key={f}
                      className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5"
                    >
                      <input
                        type="radio"
                        name={radioName}
                        value={f}
                        checked={format === f}
                        onChange={() => setFormat(f)}
                        disabled={exporting}
                        className="accent-primary size-4 shrink-0"
                        data-testid={`export-format-${f}`}
                      />
                      <span className="text-body-sm">{t(FORMAT_KEY[f])}</span>
                    </label>
                  ))}
                </fieldset>
              )}

              {error !== undefined ? (
                <p role="alert" className="text-body-sm text-destructive mt-3">
                  {t("exportChatDialog.failed", { reason: error })}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={close}
                  disabled={exporting}
                  className={cn(BUTTON, "border-border bg-secondary hover:bg-muted border")}
                  data-testid="export-chat-cancel"
                >
                  {t("exportChatDialog.cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={exporting || availableFormats.length === 0}
                  aria-busy={exporting || undefined}
                  className={cn(BUTTON, "bg-foreground text-background hover:bg-foreground/90")}
                  data-testid="export-chat-submit"
                >
                  {exporting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  {t("exportChatDialog.export")}
                </button>
              </div>
            </div>
          </ModalContent>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  },
);
ExportChatDialog.displayName = "ExportChatDialog";
