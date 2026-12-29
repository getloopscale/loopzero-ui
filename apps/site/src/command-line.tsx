import { CopyButton } from "@kit/components/primitives/copy-button/copy-button.js";
import { scrollRegion } from "@kit/lib/scroll-region.js";

/** A shell command on one line, with a button that copies it. */
export function CommandLine({ name, command }: { name: string; command: string }) {
  return (
    <div className="border-border bg-card flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-md border pr-1.5 pl-4">
      <code
        {...scrollRegion(name)}
        className="text-code-md min-w-0 flex-1 overflow-x-auto py-2 font-mono whitespace-nowrap"
      >
        {command}
      </code>
      <CopyButton value={command} aria-label="Copy the command" />
    </div>
  );
}
