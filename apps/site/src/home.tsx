import { Button } from "@kit/components/primitives/button/index.js";
import { ThemeSwitcher } from "@kit/themes/theme-switcher.js";
import { CommandLine } from "./command-line";
import { ComponentsSection } from "./components-section";
import { LiveRun } from "./live-run";
import { PhoneMenu } from "./phone-menu";
import { ScreensSection } from "./screens-section";
import { ThemesSection } from "./themes-section";

const DOCS = "https://docs.getloopscale.com/loopzero/ui/getting-started/";
const GITHUB = "https://github.com/getloopscale/loopzero-ui";
const PAGE = "mx-auto w-full max-w-[1280px] px-4 sm:px-6";

const LINKS = [
  { label: "Screens", href: "#screens" },
  { label: "Components", href: "#components" },
  { label: "Themes", href: "#themes" },
  { label: "Docs", href: DOCS },
  { label: "GitHub", href: GITHUB },
];

const LINK =
  "text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none";

/** The LoopScale mark from the brand folder. Only its dot takes the brand color. */
function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-6 shrink-0" aria-hidden="true">
      <circle cx="12" cy="18" r="2.6" className="fill-[#688508] dark:fill-[#C4E34F]" />
      <path
        d="M20,18 A8,8 0 0 1 4,18 A12,12 0 0 1 28,18"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
    </svg>
  );
}

export function Home() {
  return (
    <>
      <header className="border-border bg-background sticky top-0 z-40 border-b">
        <div className={`${PAGE} flex h-14 items-center gap-2 md:gap-8`}>
          <PhoneMenu links={LINKS} className="-ml-2 md:hidden" />
          <a
            href="/"
            className="text-body-md flex items-center gap-2 font-semibold whitespace-nowrap"
          >
            <Mark />
            LoopZero UI
          </a>
          <nav aria-label="Main" className="text-body-md hidden gap-6 md:flex">
            {LINKS.map((link) => (
              <a key={link.label} href={link.href} className={LINK}>
                {link.label}
              </a>
            ))}
          </nav>
          <ThemeSwitcher className="ml-auto" />
        </div>
      </header>

      <main className={PAGE}>
        <div className="grid gap-6 pt-14 pb-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-4">
          <div>
            <h1 className="font-display max-w-[18ch] text-[34px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance sm:text-[46px]">
              React components for AI agent interfaces
            </h1>
            <p className="text-body-lg text-muted-foreground mt-4 max-w-[54ch]">
              Chat, tool calls, approvals, diffs and bots, for any React 18 or 19 app. The agent
              below is waiting for you: approve or deny, and watch every component follow.
            </p>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
            <CommandLine name="Install command" command="pnpm add loopzero-ui" />
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <a href={DOCS}>Get started</a>
              </Button>
              <Button asChild variant="secondary">
                <a href="#components">Browse components</a>
              </Button>
            </div>
          </div>
        </div>
        <div className="pb-[72px]">
          <LiveRun />
        </div>
        <ScreensSection />
        <ComponentsSection />
        <ThemesSection />
      </main>

      <footer className="border-border border-t">
        <div className={`${PAGE} text-body-md flex flex-wrap gap-x-6 gap-y-3 py-8`}>
          <a href="https://www.getloopscale.com/" className={LINK}>
            LoopScale
          </a>
          <a href={DOCS} className={LINK}>
            Docs
          </a>
          <a href={GITHUB} className={LINK}>
            GitHub
          </a>
          <a href="https://www.npmjs.com/package/loopzero-ui" className={LINK}>
            npm
          </a>
          <span className="text-muted-foreground sm:ml-auto">Apache-2.0</span>
        </div>
      </footer>
    </>
  );
}
