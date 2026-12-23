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
        "border-border bg-card relative my-1 inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1",
        "text-label align-middle font-mono",
      )}
      data-loopzero-source="url"
    >
      <ExternalLinkIcon className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
      {safe ? (
        <a
          href={safe}
          title={label}
          // The whole chip is the target: the text alone is 20 px high.
          className="text-primary hover:text-primary-deep focus-visible:after:ring-ring block truncate py-0.5 after:absolute after:inset-0 after:rounded-md hover:underline focus-visible:outline-none focus-visible:after:ring-2"
          rel="noopener noreferrer"
          target="_blank"
        >
          {label}
        </a>
      ) : (
        <span className="text-muted-foreground truncate" title={label}>
          {label}
        </span>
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
        "border-border bg-card relative my-1 inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1",
        "text-label align-middle font-mono",
      )}
      data-loopzero-source="document"
    >
      <FileTextIcon className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
      <span className="text-foreground truncate" title={part.title}>
        {part.title}
      </span>
      <span className="text-muted-foreground" aria-hidden="true">
        ·
      </span>
      <span className="text-muted-foreground max-w-[40%] truncate" title={part.mediaType}>
        {part.mediaType}
      </span>
    </span>
  );
}
