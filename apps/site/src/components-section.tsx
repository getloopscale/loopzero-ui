import { Button } from "@kit/components/primitives/button/index.js";
import { ComponentCards } from "./component-cards";
import { Section } from "./section";
import { catalog } from "./stories";

const SHOWN = [
  "agent-composer",
  "tool-call",
  "approval-card",
  "bot-roster",
  "diff-viewer",
  "task-plan",
];

/** A few components, and the way to all of them. */
export function ComponentsSection() {
  return (
    <Section
      id="components"
      title="Components"
      description="Open one to try it, read its code and add it to your project."
    >
      <ComponentCards items={catalog.filter((item) => SHOWN.includes(item.name))} />
      <Button asChild variant="secondary" className="mt-10">
        <a href="/components/">See all {catalog.length} components</a>
      </Button>
    </Section>
  );
}
