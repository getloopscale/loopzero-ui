import { Button } from "@kit/components/primitives/button/index.js";
import { CommandLine } from "./command-line";
import { ComponentsSection } from "./components-section";
import { DOCS } from "./layout";
import { LiveRun } from "./live-run";
import { ScreensSection } from "./screens-section";
import { ThemesSection } from "./themes-section";

export function Home() {
  return (
    <>
      <div className="grid gap-6 pt-14 pb-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-4">
        <div>
          <h1 className="font-display max-w-[18ch] text-[34px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance sm:text-[46px]">
            React components for AI agent interfaces
          </h1>
          <p className="text-body-lg text-muted-foreground mt-4 max-w-[54ch]">
            Chat, tool calls, approvals, diffs and bots, for any React 18 or 19 app. The agent below
            is waiting for you: approve or deny, and watch every component follow.
          </p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <CommandLine name="Install command" command="pnpm add loopzero-ui" />
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <a href={DOCS}>Get started</a>
            </Button>
            <Button asChild variant="secondary">
              <a href="/components/">Browse components</a>
            </Button>
          </div>
        </div>
      </div>
      <div className="pb-[72px]">
        <LiveRun />
      </div>
      <ComponentsSection />
      <ScreensSection />
      <ThemesSection />
    </>
  );
}
