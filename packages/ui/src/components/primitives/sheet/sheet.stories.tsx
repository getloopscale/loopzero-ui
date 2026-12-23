import type { Story } from "@ladle/react";
import { Button } from "../button/button.js";
import { Sheet } from "./sheet.js";

export default { title: "Primitives / Surface / Sheet" };

function Demo({ side }: { side: "right" | "left" | "top" | "bottom" }) {
  return (
    <Sheet>
      <Sheet.Trigger asChild>
        <Button variant="secondary">Open {side}</Button>
      </Sheet.Trigger>
      <Sheet.Content side={side}>
        <Sheet.Header>
          <Sheet.Title>Memory</Sheet.Title>
          <Sheet.Description>
            Episodes, wiki pages and settings for the agent's durable memory.
          </Sheet.Description>
        </Sheet.Header>
        <Sheet.Body>
          <p className="text-body-md">
            This is a side panel anchored to the {side} edge. Use it for workspace overlays,
            settings, and contextual filters.
          </p>
          <ul className="text-body-sm text-muted-foreground mt-4 list-disc space-y-1 pl-5">
            <li>Modal: blocks the main pane behind a backdrop.</li>
            <li>Slides in from the chosen edge.</li>
            <li>Closes with Esc, overlay click, or the X button.</li>
          </ul>
        </Sheet.Body>
        <Sheet.Footer>
          <Sheet.Close asChild>
            <Button variant="ghost">Cancel</Button>
          </Sheet.Close>
          <Sheet.Close asChild>
            <Button>Apply</Button>
          </Sheet.Close>
        </Sheet.Footer>
      </Sheet.Content>
    </Sheet>
  );
}

export const Sides: Story = () => (
  <div className="flex flex-wrap gap-3">
    <Demo side="right" />
    <Demo side="left" />
    <Demo side="top" />
    <Demo side="bottom" />
  </div>
);

export const LongContent: Story = () => (
  <Sheet defaultOpen>
    <Sheet.Content>
      <Sheet.Header>
        <Sheet.Title>~/memory/averyveryverylongunbrokenidentifier/episode.md</Sheet.Title>
        <Sheet.Description>The body scrolls. The header and the footer stay.</Sheet.Description>
      </Sheet.Header>
      <Sheet.Body tabIndex={0} role="region" aria-label="Episodes">
        <ul className="grid gap-3">
          {Array.from({ length: 40 }, (_, i) => `Episode ${i + 1}`).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Sheet.Body>
      <Sheet.Footer>
        <Sheet.Close asChild>
          <Button>Done</Button>
        </Sheet.Close>
      </Sheet.Footer>
    </Sheet.Content>
  </Sheet>
);
