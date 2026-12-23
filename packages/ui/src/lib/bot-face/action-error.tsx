"use client";

import { cn } from "../cn.js";
import { useLabels } from "../i18n/use-labels.js";

interface ActionErrorProps {
  /** What did not happen: "The bot was not added". */
  what: string;
  /** Why, from `useAsyncAction`. A failure without a message is an empty text. */
  reason: string | undefined;
  className?: string;
}

/** Says under a button why its action failed. Renders nothing while nothing has. */
export function ActionError({ what, reason, className }: ActionErrorProps) {
  const t = useLabels();
  if (reason === undefined) return null;
  return (
    <p
      role="alert"
      className={cn("text-body-sm text-destructive min-w-0 [overflow-wrap:anywhere]", className)}
    >
      {reason ? t("bot.failure", { what, reason }) : what}
    </p>
  );
}
