"use client";

import { File, FileCode, FileImage, FileSpreadsheet, FileText, X } from "lucide-react";
import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";
import type { Attachment } from "../../../types/chat.js";

const typeIcon: Record<string, IconComponent> = {
  image: FileImage,
  spreadsheet: FileSpreadsheet,
  code: FileCode,
  text: FileText,
};

interface AttachmentChipProps extends HTMLAttributes<HTMLDivElement> {
  attachment: Attachment;
  onRemove?: (id: string) => void;
}

/**
 * AttachmentChip — file pill shown in chat composer or message attachments row.
 *
 * Visual: rounded chip with type-icon + name + size + optional remove button.
 * Truncates the name with `text-ellipsis`; full name available via title.
 */
const AttachmentChip = forwardRef<HTMLDivElement, AttachmentChipProps>(
  ({ className, attachment, onRemove, ...props }, ref) => {
    const t = useLabels();
    const Icon: IconComponent = (attachment.type ? typeIcon[attachment.type] : undefined) ?? File;
    return (
      <div
        data-slot="attachment-chip"
        ref={ref}
        className={cn(
          "border-border/40 bg-muted/60 inline-flex max-w-[min(18rem,100%)] items-center gap-2 rounded-md border px-2 py-1",
          "text-code-sm text-muted-foreground font-mono",
          className,
        )}
        {...props}
      >
        <Icon className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
        <span className="text-foreground min-w-0 truncate" title={attachment.name}>
          {attachment.name}
        </span>
        {attachment.size ? (
          <span className="max-w-[50%] shrink-0 truncate" title={attachment.size}>
            {attachment.size}
          </span>
        ) : null}
        {onRemove ? (
          <button
            type="button"
            onClick={() => onRemove(attachment.id)}
            aria-label={t("attachmentChip.remove", { name: attachment.name })}
            className={cn(
              "text-muted-foreground hover:bg-muted hover:text-destructive -my-0.5 -mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
            )}
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    );
  },
);
AttachmentChip.displayName = "AttachmentChip";

export { AttachmentChip };
