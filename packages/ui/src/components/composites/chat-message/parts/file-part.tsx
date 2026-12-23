/**
 * `<FilePart>` — renders a `FileUIPart` as an image preview (`image/*`) or
 * a generic file chip (everything else).
 *
 * Security: only `http(s)` and `data:` URLs render. Anything else degrades
 * to a plain text label.
 */
import { FileIcon, ImageIcon } from "lucide-react";
import type { JSX } from "react";
import { cn } from "../../../../lib/cn.js";
import { useLabels } from "../../../../lib/i18n/use-labels.js";
import { safeHref } from "../../../../lib/safe-href.js";
import type { FileUIPart } from "../../../../types/chat.js";

export interface FilePartProps {
  part: FileUIPart;
}

function isImage(mediaType: string): boolean {
  return mediaType.startsWith("image/") || mediaType === "image";
}

export function FilePart({ part }: FilePartProps): JSX.Element {
  const t = useLabels();
  const safeUrl = safeHref(part.url);
  const label = part.filename ?? part.url.split("/").pop() ?? "file";

  if (isImage(part.mediaType)) {
    if (!safeUrl) {
      return (
        <div
          data-slot="file-part"
          className={cn(
            "border-border bg-muted/30 my-2 inline-flex max-w-full items-center gap-2 rounded-md border px-3 py-2",
            "text-body-sm text-muted-foreground",
          )}
        >
          <ImageIcon className="size-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
          <span className="text-destructive shrink-0">({t("chatMessage.blocked")})</span>
        </div>
      );
    }
    return (
      <figure
        className="border-border my-3 overflow-hidden rounded-lg border"
        data-loopzero-file="image"
      >
        <img src={safeUrl} alt={label} className="block max-w-full" loading="lazy" />
        {part.filename ? (
          <figcaption className="border-border bg-muted/30 text-label-caps text-muted-foreground border-t px-3 py-1.5 font-mono [overflow-wrap:anywhere]">
            {part.filename}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  return (
    <div
      className={cn(
        "border-border bg-card my-2 inline-flex max-w-full items-center gap-2 rounded-md border px-3 py-2",
        "text-body-sm",
      )}
      data-loopzero-file="generic"
    >
      <FileIcon className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
      {safeUrl ? (
        <a
          href={safeUrl}
          className="text-primary hover:text-primary-deep focus-visible:ring-ring min-w-0 rounded-sm py-0.5 [overflow-wrap:anywhere] hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          {label}
        </a>
      ) : (
        <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
      )}
      <span className="text-label text-muted-foreground shrink-0 font-mono">{part.mediaType}</span>
    </div>
  );
}
