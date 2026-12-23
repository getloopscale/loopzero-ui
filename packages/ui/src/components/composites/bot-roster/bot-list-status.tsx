import { Alert } from "../../primitives/alert/index.js";
import { Button } from "../../primitives/button/index.js";
import { Skeleton } from "../../primitives/skeleton/index.js";

export interface BotListStatusProps {
  /** Why the list did not load. Without it the list is loading. */
  error?: string;
  onRetry?: () => void;
  text: { loading: string; error: string; retry: string };
}

/** What a list about a bot shows in place of its rows while they load, or when they did not. */
export function BotListStatus({ error, onRetry, text }: BotListStatusProps) {
  if (error) {
    return (
      <Alert
        intent="destructive"
        title={text.error}
        description={error}
        action={
          onRetry ? (
            <Button size="sm" variant="secondary" onClick={onRetry}>
              {text.retry}
            </Button>
          ) : undefined
        }
      />
    );
  }
  return (
    <div role="status" className="grid gap-4 py-4">
      <span className="sr-only">{text.loading}</span>
      {["a", "b", "c"].map((row) => (
        <div key={row} className="grid gap-2" aria-hidden="true">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}
