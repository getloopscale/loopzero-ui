/**
 * `<SourceUrlPart>` + `<SourceDocumentPart>` — render `source-url` and
 * `source-document` citations as compact link chips.
 */
import { ExternalLinkIcon, FileTextIcon } from "lucide-react";
import type { JSX } from "react";
import { cn } from "../../../../lib/cn.js";
import { safeHref } from "../../../../lib/safe-href.js";
import type { SourceDocumentUIPart, SourceUrlUIPart } from "../../../../types/chat.js";

export interface SourceUrlPartProps {
  part: SourceUrlUIPart;
}

export function SourceUrlPart({ part }: SourceUrlPartProps): JSX.Element {
  const safe = safeHref(part.url);
  const label = part.title || part.url;
  return (
    <span
      data-slot="source-url-part"
      className={cn(
        "border-border bg-card my-1 inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1",
        "text-label align-middle font-mono",
      )}
      data-loopzero-source="url"
    >
      <ExternalLinkIcon className="text-muted-foreground size-3" aria-hidden="true" />
      {safe ? (
        <a
          href={safe}
          className="text-primary hover:text-primary-deep truncate hover:underline"
          rel="noopener noreferrer"
          target="_blank"
        >
          {label}
        </a>
      ) : (
        <span className="text-muted-foreground truncate">{label}</span>
      )}
    </span>
  );
}

export interface SourceDocumentPartProps {
  part: SourceDocumentUIPart;
}

export function SourceDocumentPart({ part }: SourceDocumentPartProps): JSX.Element {
  return (
    <span
      data-slot="source-document-part"
      className={cn(
        "border-border bg-card my-1 inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1",
        "text-label align-middle font-mono",
      )}
      data-loopzero-source="document"
    >
      <FileTextIcon className="text-muted-foreground size-3" aria-hidden="true" />
      <span className="text-foreground truncate">{part.title}</span>
      <span className="text-muted-foreground">·</span>
      <span className="text-muted-foreground">{part.mediaType}</span>
    </span>
  );
}
