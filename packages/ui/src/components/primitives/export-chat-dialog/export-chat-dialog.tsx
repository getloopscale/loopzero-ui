"use client";

import { Download, Loader2 } from "lucide-react";
import { forwardRef, useState } from "react";

import { cn } from "../../../lib/cn.js";

/**
 * ExportChatDialog — modal letting users export a chat session in selectable
 * formats. Async-aware: `onExport` returning a Promise disables the button
 * until resolution.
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

const FORMAT_LABELS: Record<ExportFormat, string> = {
  markdown: "Markdown (.md)",
  json: "JSON",
  jsonl: "JSONL (one message per line)",
  sharegpt: "ShareGPT trajectory",
};

const DEFAULT_FORMATS: ExportFormat[] = ["markdown", "json", "jsonl", "sharegpt"];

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
    const [exporting, setExporting] = useState(false);
    // The choice is kept across renders while `availableFormats` can change, so a choice the
    // list no longer offers falls back to the first format it does offer.
    const format = availableFormats.includes(chosenFormat)
      ? chosenFormat
      : (availableFormats[0] ?? chosenFormat);

    if (!open) return null;

    const handleExport = async () => {
      setExporting(true);
      try {
        await Promise.resolve(onExport(format));
        onOpenChange(false);
      } finally {
        setExporting(false);
      }
    };

    return (
      <div
        data-slot="export-chat-dialog"
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-chat-dialog-title"
        className={cn(
          "bg-background/80 fixed inset-0 z-50 flex items-center justify-center backdrop-blur",
          className,
        )}
        data-testid={dataTestId ?? "export-chat-dialog"}
      >
        <div className="border-border bg-card w-full max-w-sm rounded-lg border p-4 shadow-lg">
          <h2 id="export-chat-dialog-title" className="text-base font-semibold">
            Export chat
            {sessionLabel !== undefined && sessionLabel.length > 0 && (
              <span className="text-muted-foreground ml-2 text-xs">{sessionLabel}</span>
            )}
          </h2>

          <fieldset className="mt-3 space-y-1.5">
            <legend className="sr-only">Choose format</legend>
            {availableFormats.map((f) => (
              <label
                key={f}
                className="hover:bg-muted/30 flex cursor-pointer items-center gap-2 rounded px-2 py-1"
              >
                <input
                  type="radio"
                  name="export-format"
                  value={f}
                  checked={format === f}
                  onChange={() => setFormat(f)}
                  disabled={exporting}
                  data-testid={`export-format-${f}`}
                />
                <span className="text-sm">{FORMAT_LABELS[f]}</span>
              </label>
            ))}
          </fieldset>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={exporting}
              className="border-border hover:bg-muted/30 rounded-md border px-3 py-1.5 text-sm disabled:opacity-50"
              data-testid="export-chat-cancel"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50"
              data-testid="export-chat-submit"
            >
              {exporting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Download className="size-4" aria-hidden />
              )}
              Export
            </button>
          </div>
        </div>
      </div>
    );
  },
);
ExportChatDialog.displayName = "ExportChatDialog";
