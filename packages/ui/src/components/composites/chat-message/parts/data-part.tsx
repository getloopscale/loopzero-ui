/**
 * `<DataPart>` — renders a `DataUIPart` (`type: "data-${name}"`).
 *
 * Consumer-defined data parts get routed to a custom renderer via the
 * `dataRenderers` prop on `<ChatMessage>`. Without a matching renderer,
 * the part renders as a compact `<details>` JSON dump (debug-friendly).
 */
import { CodeIcon } from "lucide-react";
import type { JSX } from "react";
import { cn } from "../../../../lib/cn.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../../lib/scroll-region.js";
import type { DataUIPart } from "../../../../types/chat.js";

export type DataRenderer = (data: unknown, part: DataUIPart) => JSX.Element;
export type DataRendererMap = Record<string, DataRenderer>;

export interface DataPartProps {
  part: DataUIPart;
  /** Map of `data-${name}` → renderer. */
  renderers?: DataRendererMap;
}

function deriveDataName(part: DataUIPart): string {
  return part.type.slice("data-".length);
}

export function DataPart({ part, renderers }: DataPartProps): JSX.Element {
  const name = deriveDataName(part);
  const renderer = renderers?.[part.type] ?? renderers?.[name];
  if (renderer) return renderer(part.data, part);

  return (
    <details
      className={cn("border-border bg-muted/20 text-body-sm my-2 rounded-md border px-3 py-1.5")}
      data-loopzero-data={name}
    >
      <summary className="text-label-caps text-muted-foreground focus-visible:ring-ring flex cursor-pointer items-center gap-1.5 rounded-sm font-mono tracking-wider uppercase focus-visible:ring-2 focus-visible:outline-none">
        <CodeIcon className="size-3.5" aria-hidden="true" />
        <span>data-{name}</span>
      </summary>
      <pre
        {...scrollRegion(`data-${name}`)}
        className={cn(
          "border-border text-code-sm mt-2 max-h-96 overflow-auto border-t pt-2",
          SCROLL_REGION_FOCUS,
        )}
      >
        <code>{safeStringify(part.data)}</code>
      </pre>
    </details>
  );
}

function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
