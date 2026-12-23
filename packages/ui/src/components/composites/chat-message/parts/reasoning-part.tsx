/**
 * `<ReasoningPart>` — renders a `ReasoningUIPart` as a native `<details>`
 * collapsible. The summary says "Reasoning";
 * expanded content is rendered as markdown via `<ChatMessageResponse>`.
 *
 * Native `<details>` (vs a JS-driven Collapsible) — zero JS for the toggle,
 * keyboard accessible by default, persists state via the DOM.
 */
import { BrainCircuitIcon } from "lucide-react";
import type { JSX } from "react";
import { cn } from "../../../../lib/cn.js";
import { useLabels } from "../../../../lib/i18n/use-labels.js";
import type { ReasoningUIPart } from "../../../../types/chat.js";
import { ChatMessageResponse } from "../chat-message-response.js";

export interface ReasoningPartProps {
  part: ReasoningUIPart;
  /** Open by default. Useful while the model is still streaming reasoning. */
  defaultOpen?: boolean;
}

export function ReasoningPart({ part, defaultOpen }: ReasoningPartProps): JSX.Element {
  const t = useLabels();
  const isStreaming = part.state === "streaming";
  const open = defaultOpen ?? isStreaming;
  return (
    <details
      data-slot="reasoning-part"
      className={cn(
        "border-border bg-muted/20 my-2 rounded-md border px-3 py-2",
        "[&[open]]:bg-muted/40",
      )}
      open={open}
      data-loopzero-reasoning=""
    >
      <summary
        className={cn(
          "text-label-caps text-muted-foreground cursor-pointer list-none font-mono tracking-wider uppercase",
          "flex items-center gap-1.5 marker:hidden",
          "hover:text-foreground transition-colors",
          "focus-visible:ring-ring rounded-sm focus-visible:ring-2 focus-visible:outline-none",
        )}
      >
        <BrainCircuitIcon className="size-3.5" aria-hidden="true" />
        <span>{t("chatMessage.reasoning")}</span>
        {isStreaming ? <span aria-hidden="true">…</span> : null}
      </summary>
      <div className="border-border mt-2 border-t pt-2">
        <ChatMessageResponse text={part.text} isStreaming={isStreaming} />
      </div>
    </details>
  );
}
