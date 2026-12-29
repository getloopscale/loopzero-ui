import { Button } from "@kit/components/primitives/button/index.js";
import { useTheme } from "@kit/themes/theme-provider.js";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { PreviewFrame, previewUrl } from "./preview-frame";
import { Section } from "./section";

const SCREENS = [
  { label: "Bot team", story: "screens/bot-team" },
  { label: "Code workspace", story: "screens/code-workspace" },
  { label: "Running task", story: "screens/task-running" },
  { label: "Finished task", story: "screens/task-completed" },
  { label: "Chat home", story: "screens/chat-home" },
] as const;

export function ScreensSection() {
  const { theme, mode } = useTheme();
  const [screen, setScreen] = useState<(typeof SCREENS)[number]>(SCREENS[0]);
  return (
    <Section
      id="screens"
      title="Screens"
      description="Whole pages made only of components from the kit. They are live: open a menu, send a message, approve a post."
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Screen</legend>
          {SCREENS.map((item) => (
            <Button
              key={item.story}
              size="sm"
              variant={item === screen ? "secondary" : "ghost"}
              aria-pressed={item === screen}
              onClick={() => setScreen(item)}
            >
              {item.label}
            </Button>
          ))}
        </fieldset>
        <Button asChild size="sm" variant="ghost">
          <a href={previewUrl(screen.story, theme.name, mode)} target="_blank" rel="noreferrer">
            Open in a new tab
            <ExternalLink aria-hidden="true" />
          </a>
        </Button>
      </div>
      <div className="border-border overflow-hidden rounded-xl border">
        <PreviewFrame
          key={screen.story}
          title={`${screen.label} screen`}
          story={screen.story}
          designWidth={1440}
          height={720}
        />
      </div>
    </Section>
  );
}
