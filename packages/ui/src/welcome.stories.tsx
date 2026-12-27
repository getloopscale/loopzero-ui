import type { Story } from "@ladle/react";
import { ChevronRight } from "lucide-react";
import packageJson from "../package.json";
import { scrollRegion } from "./lib/scroll-region.js";

export default { title: "Welcome" };

const SECTIONS = [
  {
    title: "Foundations",
    description: "Colors, typography, spacing, elevation and motion.",
    path: "?story=foundations-colors--palette",
  },
  {
    title: "Themes",
    description: "Every theme that ships with the package, in light and dark.",
    path: "?story=themes-themeswitcher--all-themes",
  },
  {
    title: "Primitives",
    description: "Single components, such as Button, Badge, Card and ToolCall.",
    path: "?story=primitives-foundations-button--variants",
  },
  {
    title: "Composites",
    description: "Components made of others, such as ChatMessage and AgentTimeline.",
    path: "?story=composites-paas-deploymentrow--list",
  },
  {
    title: "Screens",
    description: "Whole pages: chat, tasks, code and a team of bots.",
    path: "?story=screens-chat-home--default",
  },
];

export const Default: Story = () => (
  <div className="grid max-w-3xl gap-10">
    <header className="grid gap-3">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="font-display text-headline tracking-tight">loopzero-ui</h1>
        <span data-package-version="" className="text-code-sm text-muted-foreground font-mono">
          {packageJson.version}
        </span>
      </div>
      <p className="text-body-lg text-muted-foreground max-w-prose">
        React components for agent interfaces: chat, tool calls, approvals, bots and the pages
        around them.
      </p>
    </header>

    <section className="grid gap-3">
      <h2 className="font-display text-title-lg tracking-tight">Browse the components</h2>
      <ul className="border-border divide-border divide-y border-y">
        {SECTIONS.map((section) => (
          <li key={section.title}>
            <a
              href={section.path}
              className="hover:bg-muted/40 focus-visible:ring-ring flex items-center gap-4 px-2 py-4 focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
                <span className="text-body-md font-medium">{section.title}</span>
                <span className="text-body-md text-muted-foreground">{section.description}</span>
              </span>
              <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>

    <section className="grid gap-3">
      <h2 className="font-display text-title-lg tracking-tight">Install</h2>
      <pre
        {...scrollRegion("Install")}
        className="bg-card text-code-md overflow-x-auto rounded-xl border p-5 font-mono"
      >
        {`pnpm add loopzero-ui

# in your app root
import { ThemeProvider, builtinThemes, Button } from "loopzero-ui";
import "loopzero-ui/tokens.css";
import "loopzero-ui/styles.css";

<ThemeProvider themes={builtinThemes}>
  <Button>Deploy</Button>
</ThemeProvider>`}
      </pre>
    </section>
  </div>
);
